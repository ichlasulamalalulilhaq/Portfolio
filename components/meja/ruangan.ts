import * as THREE from "three";
import { asset } from "@/lib/asset";
import meta from "@/data/ruang.json";

/**
 * Ruangan yang cahayanya sudah dihitung lebih dulu di Blender (lihat folder studio/).
 * Semua benda memakai satu bahan, satu gambar warna, dan satu peta cahaya, jadi ringan digambar.
 */
export type Bagian = (typeof meta.bagian)[number];
export interface Isi {
  bagian: Record<string, THREE.BufferGeometry>;
  benda: THREE.ShaderMaterial;
  dinding: { geo: THREE.BufferGeometry; bahan: THREE.ShaderMaterial }[];
  /** Warna dinding saat ini, dipakai semua bahan. */
  warna: THREE.Color;
}
export const BAGIAN = Object.fromEntries(meta.bagian.map((b) => [b.id, b])) as Record<string, Bagian>;

const KODE_WARNA = /* glsl */ `
  vec3 tampil(vec3 c) {
    // Bagian sangat terang dilandaikan supaya tidak terpotong.
    float m = max(c.r, max(c.g, c.b));
    if (m > 0.8) {
      float s = 0.8 + 0.2 * (1.0 - exp(-(m - 0.8) / 0.2));
      c = mix(c * s / m, vec3(s), 0.16 * (1.0 - s / m));
    }
    c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    float acak = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    return c + (acak - 0.5) / 255.0;
  }`;

const bahanBenda = (gambar: THREE.Texture, cahaya: THREE.Texture, warna: THREE.Color) =>
  new THREE.ShaderMaterial({
    uniforms: { gambar: { value: gambar }, cahaya: { value: cahaya }, dinding: { value: warna } },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 warnaTitik; attribute vec2 uvCahaya; attribute vec3 sifat;
      varying vec3 vWarna, vSifat, vN, vV; varying vec2 vUv, vUvC;
      vec3 linier(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
      void main() {
        vWarna = linier(warnaTitik); vSifat = sifat; vUv = uv; vUvC = uvCahaya;
        vec4 p = modelMatrix * vec4(position, 1.0);
        vN = mat3(modelMatrix) * normal; vV = cameraPosition - p.xyz;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D gambar, cahaya; uniform vec3 dinding;
      varying vec3 vWarna, vSifat, vN, vV; varying vec2 vUv, vUvC;
      ${KODE_WARNA}
      // Studio sederhana untuk kilau: langit lembut dan satu jendela besar.
      vec3 studio(vec3 r, float k) {
        vec3 c = mix(vec3(0.30, 0.31, 0.36), vec3(0.95, 0.97, 1.0), smoothstep(-0.3, 1.0, r.y)) * 0.6;
        float j = smoothstep(0.0, 0.05 + k * 0.5, dot(r, normalize(vec3(-0.5, 0.55, 0.7))) - (0.86 - k * 0.35));
        return c + vec3(2.3, 2.15, 1.95) * j * (1.0 - 0.7 * k);
      }
      void main() {
        vec3 a = texture2D(gambar, vUv).rgb * vWarna;
        if (vSifat.z > 0.5) { gl_FragColor = vec4(tampil(a * 0.96), 1.0); return; }
        vec3 e = texture2D(cahaya, vUvC).rgb; e = e * e * 2.5;
        // Bagian teduh diangkat sedikit supaya warnanya tidak kusam.
        e = mix(e, sqrt(e), 0.3);
        float terang = dot(e, vec3(0.3, 0.6, 0.1));
        // Pantulan warna dinding ikut mewarnai benda, terutama di bagian teduh.
        e *= mix(vec3(1.0), dinding, 0.2 * (1.0 - smoothstep(0.5, 1.4, terang)));
        vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.0) n = -n;
        float k = vSifat.x, m = vSifat.y, h = 1.0 - max(dot(n, v), 0.0);
        float f = 0.04 + 0.5 * pow(h, 5.0) * (1.0 - k);
        vec3 s = studio(reflect(-v, n), k) * mix(vec3(f), a, m * 0.6) * pow(1.0 - k * 0.8, 1.4) * clamp(terang, 0.0, 1.0);
        gl_FragColor = vec4(tampil(a * e * (1.0 - m * 0.3) + s), 1.0);
      }`,
  });

const bahanDinding = (cahaya: THREE.Texture, warna: THREE.Color, muda: number) =>
  new THREE.ShaderMaterial({
    uniforms: { cahaya: { value: cahaya }, dinding: { value: warna }, muda: { value: muda } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D cahaya; uniform vec3 dinding; uniform float muda; varying vec2 vUv;
      ${KODE_WARNA}
      void main() {
        vec3 e = texture2D(cahaya, vUv).rgb; e = e * e * 2.5;
        vec3 w = mix(dinding, vec3(1.0), muda);
        // Daerah kena matahari bergeser ke putih hangat, bukan sekadar lebih terang.
        float sinar = max(dot(e, vec3(0.3, 0.6, 0.1)) - 1.0, 0.0);
        w = mix(w * min(e, vec3(1.0)), vec3(1.0, 0.955, 0.88), 1.0 - exp(-sinar * 0.95));
        gl_FragColor = vec4(tampil(w), 1.0);
      }`,
  });

async function buka(url: string) {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`Gagal memuat ${url}`);
  return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}

/** Membaca berkas model: tiap kolom disimpan sebagai selisih dari nilai sebelumnya. */
function baca(b: Uint8Array) {
  const { nv, ni, min, max } = meta;
  let o = 0;
  const d16 = () => {
    const h = new Uint16Array(nv);
    for (let i = 0, a = 0; i < nv; i++) h[i] = a = (a + b[o + i] + (b[o + nv + i] << 8)) & 65535;
    o += nv * 2;
    return h;
  };
  const d8 = () => {
    const h = new Uint8Array(nv);
    for (let i = 0, a = 0; i < nv; i++) h[i] = a = (a + b[o + i]) & 255;
    o += nv;
    return h;
  };
  const rajut = <T extends Uint16Array | Uint8Array>(k: T[], hasil: T) => {
    for (let i = 0; i < nv; i++) for (let j = 0; j < k.length; j++) hasil[i * k.length + j] = k[j][i];
    return hasil;
  };
  const p = [d16(), d16(), d16()];
  const posisi = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) posisi[i * 3 + j] = min[j] + (p[j][i] / 65535) * (max[j] - min[j]);
  const uv = rajut([d16(), d16()], new Uint16Array(nv * 2));
  const uvC = rajut([d16(), d16()], new Uint16Array(nv * 2));
  const normal = new Int8Array(rajut([d8(), d8(), d8()], new Uint8Array(nv * 3)).buffer);
  const warna = rajut([d8(), d8(), d8()], new Uint8Array(nv * 3));
  const sifat = rajut([d8(), d8(), d8()], new Uint8Array(nv * 3));
  const indeks = new Uint32Array(ni);
  for (let i = 0, a = 0; i < ni; i++) {
    const z = b[o + i] | (b[o + ni + i] << 8) | (b[o + 2 * ni + i] << 16);
    indeks[i] = a += z & 1 ? -((z + 1) >> 1) : z >> 1;
  }
  const hasil: Record<string, THREE.BufferGeometry> = {};
  for (const g of meta.bagian) {
    const [v, n] = g.v;
    const geo = new THREE.BufferGeometry();
    const pasang = (nama: string, a: THREE.TypedArray, u: number, norm: boolean) => geo.setAttribute(nama, new THREE.BufferAttribute(a.slice(v * u, (v + n) * u), u, norm));
    pasang("position", posisi, 3, false);
    pasang("normal", normal, 3, true);
    pasang("uv", uv, 2, true);
    pasang("uvCahaya", uvC, 2, true);
    pasang("warnaTitik", warna, 3, true);
    pasang("sifat", sifat, 3, true);
    geo.setIndex(new THREE.BufferAttribute(indeks.slice(g.i[0], g.i[0] + g.i[1]), 1));
    geo.boundingBox = new THREE.Box3(new THREE.Vector3(...g.min), new THREE.Vector3(...g.max));
    geo.boundingSphere = geo.boundingBox.getBoundingSphere(new THREE.Sphere());
    hasil[g.id] = geo;
  }
  return hasil;
}

export async function muatRuangan(ringan: boolean, anisotropi: number): Promise<Isi> {
  const pemuat = new THREE.TextureLoader();
  const tekstur = async (nama: string, srgb = false) => {
    const t = await pemuat.loadAsync(asset(`/3d/${nama}.webp`));
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = srgb ? anisotropi : 1;
    return t;
  };
  const nama = ["belakang", "lantai", "kiri", "kanan"] as const;
  const [data, gambar, cahaya, ...sisi] = await Promise.all([buka(asset("/3d/ruang.dat")), tekstur("gambar", true), tekstur(ringan ? "cahaya-kecil" : "cahaya"), ...nama.map((n) => tekstur(n))]);
  const { kiri: a, kanan: b, lantai: l, atas: t, depan } = meta.dinding;
  // Dinding dan lantai diperpanjang ke arah kamera; bagian tambahannya meneruskan tepi peta cahaya.
  const d = 64;
  const x = (d + 3) / (depan + 3);
  const titik: Record<string, number[]> = {
    belakang: [a, l, -3, b, l, -3, b, t, -3, a, t, -3],
    lantai: [a, l, d, b, l, d, b, l, -3, a, l, -3],
    kiri: [a, l, d, a, l, -3, a, t, -3, a, t, d],
    kanan: [b, l, -3, b, l, d, b, t, d, b, t, -3],
  };
  const uv: Record<string, number[]> = {
    belakang: [0, 0, 1, 0, 1, 1, 0, 1],
    lantai: [0, 1 - x, 1, 1 - x, 1, 1, 0, 1],
    kiri: [1 - x, 0, 1, 0, 1, 1, 1 - x, 1],
    kanan: [0, 0, x, 0, x, 1, 0, 1],
  };
  const warna = new THREE.Color();
  return {
    bagian: baca(data),
    benda: bahanBenda(gambar, cahaya, warna),
    dinding: nama.map((n, i) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(titik[n], 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv[n], 2));
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      return { geo, bahan: bahanDinding(sisi[i], warna, n === "lantai" ? 0.34 : 0) };
    }),
    warna,
  };
}
