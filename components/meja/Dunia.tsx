"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, Html } from "@react-three/drei";
import * as THREE from "three";
import { ADEGAN, guliran, HALAMAN, rapikan } from "@/lib/adegan";
import { bayangan, W } from "@/lib/warna";
import { BAGIAN, muatRuangan, type Isi } from "./ruangan";
import { Hujan, Lanskap } from "./sains";

type V3 = [number, number, number];

interface Bidik {
  /** Titik yang dilihat, arah datangnya kamera, dan luas bidang yang harus muat. */
  lihat: V3;
  arah: V3;
  luas: [number, number];
  /** 0: kamera datar sehingga garis tegak tetap tegak. 1: kamera menunduk bebas. */
  tunduk?: number;
}

const FOV = 24;

/** Perhentian kamera, urutannya sama dengan ADEGAN. Yang terakhir khusus halaman Galeri. */
export const HENTI: Bidik[] = [
  { lihat: [1.0, 1.35, -1.6], arah: [0, 0.055, 1], luas: [22.4, 10.4] },
  { lihat: [-7.0, -0.62, 0.7], arah: [0.36, 0.42, 1], luas: [5.0, 3.9], tunduk: 1 },
  { lihat: [2.5, 0.28, 1.35], arah: [-0.3, 0.8, 1], luas: [2.7, 2.4], tunduk: 1 },
  { lihat: [0.05, 0.86, -0.6], arah: [0.16, 0.16, 1], luas: [3.7, 2.45] },
  { lihat: [8.7, 0.1, -1.8], arah: [0.12, 0.04, 1], luas: [6.0, 6.5] },
  { lihat: [-3.0, 0.92, -1.0], arah: [0.2, 0.12, 1], luas: [3.1, 2.4] },
  { lihat: [3.4, 1.02, -1.0], arah: [0.3, 0.16, 1], luas: [3.2, 2.8] },
  { lihat: [-10.2, 1.5, 6.2], arah: [1, 0.03, 0.05], luas: [7.9, 5.2] },
];
// Di layar tegak, pembuka cukup memuat papan nama dan meja.
const PEMBUKA_TEGAK: Bidik = { lihat: [0, 1.6, -1.6], arah: [0, 0.055, 1], luas: [9.4, 10.2] };
const JUMLAH = ADEGAN.length;

interface Pandang {
  lihat: THREE.Vector3;
  dari: THREE.Vector3;
  ox: number;
  oy: number;
  tunduk: number;
}

/** Posisi kamera untuk satu perhentian, disesuaikan dengan bentuk layar. */
export function pandang(n: number, l: number, t: number, dalam: boolean, fov: number): Pandang {
  const lebar = l >= 900;
  const b = !lebar && n === 0 ? PEMBUKA_TEGAK : HENTI[n];
  // Bagian layar yang boleh diisi benda, dan pusatnya (0..1).
  let r = lebar ? [0.5, 0.82, 0.735, 0.5] : [0.94, 0.42, 0.5, 0.33];
  if (n === 0) r = lebar ? [1, 0.86, 0.5, 0.47] : [1, 0.62, 0.5, 0.38];
  if (dalam) r = lebar ? [0.8, 0.54, 0.5, 0.36] : [0.96, 0.44, 0.5, 0.32];
  const [fw, fh, ox, oy] = r;
  const jarak = Math.max(b.luas[0] / fw / (l / t), b.luas[1] / fh) / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));
  const lihat = new THREE.Vector3(...b.lihat);
  return { lihat, dari: lihat.clone().add(new THREE.Vector3(...b.arah).normalize().multiplyScalar(jarak)), ox, oy, tunduk: b.tunduk ?? 0 };
}

const alat = new THREE.Vector3();

/** Mengarahkan kamera, lalu menggeser lensa supaya titik yang dilihat jatuh tepat di (ox, oy) layar. */
export function bidik(cam: THREE.PerspectiveCamera, q: Pandang, l: number, t: number) {
  cam.position.copy(q.dari);
  cam.lookAt(q.lihat.x, q.dari.y + (q.lihat.y - q.dari.y) * q.tunduk, q.lihat.z);
  cam.clearViewOffset();
  cam.updateMatrixWorld();
  alat.copy(q.lihat).project(cam);
  cam.setViewOffset(l, t, ((alat.x + 1) / 2 - q.ox) * l, ((1 - alat.y) / 2 - q.oy) * t, l, t);
}

const ATAS = new THREE.Vector3(0, 1, 0);

/** Kamera melayang menyusuri satu lintasan lengkung mengikuti guliran, dan terbang ke benda di halaman lain. */
function Juru({ jalur, diam }: { jalur: string; diam: boolean }) {
  const { camera, size } = useThree();
  const kursor = useRef({ x: 0, y: 0, kx: 0, ky: 0 });
  const kini = useRef<Pandang | null>(null);

  const lintasan = useMemo(() => {
    const p = Array.from({ length: JUMLAH }, (_, i) => pandang(i, size.width, size.height, false, FOV));
    return { p, dari: new THREE.CatmullRomCurve3(p.map((x) => x.dari), false, "catmullrom", 0.35), lihat: new THREE.CatmullRomCurve3(p.map((x) => x.lihat), false, "catmullrom", 0.35) };
  }, [size.width, size.height]);

  useEffect(() => {
    const g = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      kursor.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      kursor.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", g, { passive: true });
    return () => window.removeEventListener("pointermove", g);
  }, []);

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const j = rapikan(jalur);
    const d = Math.min(dt, 0.05);
    let tuju: Pandang;
    if (j === "/") {
      const a = Math.min(JUMLAH - 2, Math.floor(guliran.s));
      const f = guliran.s - a;
      // Kecepatan tidak pernah jatuh ke nol mendadak, jadi tidak ada hentakan.
      const e = diam ? Math.round(f) : THREE.MathUtils.lerp(f, THREE.MathUtils.smootherstep(f, 0, 1), 0.8);
      const u = Math.min(1, (a + e) / (JUMLAH - 1));
      const [A, B] = [lintasan.p[a], lintasan.p[a + 1]];
      tuju = { lihat: lintasan.lihat.getPoint(u), dari: lintasan.dari.getPoint(u), ox: A.ox + (B.ox - A.ox) * e, oy: A.oy + (B.oy - A.oy) * e, tunduk: A.tunduk + (B.tunduk - A.tunduk) * e };
      // Selama teks menetap, kamera tetap mengitari benda perlahan.
      if (!diam) tuju.dari.sub(tuju.lihat).applyAxisAngle(ATAS, (guliran.diam - 0.5) * 0.14).add(tuju.lihat);
    } else tuju = pandang(HALAMAN[j].henti, size.width, size.height, true, cam.fov);

    const k = kursor.current;
    if (!diam) {
      const a = 1 - Math.exp(-d * 3);
      k.kx += (k.x - k.kx) * a;
      k.ky += (k.y - k.ky) * a;
      const jarak = tuju.dari.distanceTo(tuju.lihat);
      tuju.dari.x += k.kx * jarak * 0.022;
      tuju.dari.y -= k.ky * jarak * 0.01;
    }
    const s = kini.current;
    if (!s || diam) kini.current = tuju;
    else {
      const a = 1 - Math.exp(-d * (j === "/" ? 9 : 3));
      s.lihat.lerp(tuju.lihat, a);
      s.dari.lerp(tuju.dari, a);
      s.ox += (tuju.ox - s.ox) * a;
      s.oy += (tuju.oy - s.oy) * a;
      s.tunduk += (tuju.tunduk - s.tunduk) * a;
    }
    const q = kini.current!;
    cam.position.copy(q.dari);
    bidik(cam, q, size.width, size.height);
  });
  return null;
}

interface PropsPintu {
  id: string;
  ke: string;
  nama: string;
  isi: Isi;
  jalur: string;
  pergi: (ke: string) => void;
}

/** Benda yang bisa dipencet untuk membuka halaman. */
function Pintu({ id, ke, nama, isi, jalur, pergi }: PropsPintu) {
  const [sorot, setSorot] = useState(false);
  const benda = useRef<THREE.Mesh>(null);
  const sini = ke === rapikan(jalur);
  const { tengah, ukuran, atas } = useMemo(() => {
    const [a, b] = [BAGIAN[id].min, BAGIAN[id].max];
    return { tengah: a.map((x, i) => (x + b[i]) / 2) as V3, ukuran: a.map((x, i) => b[i] - x + 0.08) as V3, atas: [(a[0] + b[0]) / 2, b[1] + 0.22, b[2]] as V3 };
  }, [id]);

  useEffect(() => {
    document.body.style.cursor = sorot && !sini ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [sorot, sini]);

  useFrame((_, dt) => {
    if (!benda.current) return;
    const beda = (sorot && !sini ? 0.09 : 0) - benda.current.position.y;
    if (Math.abs(beda) > 0.0005) benda.current.position.y += beda * (1 - Math.exp(-Math.min(dt, 0.05) * 12));
  });

  return (
    <group>
      <mesh ref={benda} geometry={isi.bagian[id]} material={isi.benda} raycast={() => null} />
      {/* Kotak sentuh yang diam, supaya benda kecil dan tipis tetap mudah dipencet. */}
      <mesh
        position={tengah}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType === "mouse") setSorot(true);
        }}
        onPointerOut={() => setSorot(false)}
        onClick={(e) => {
          e.stopPropagation();
          // Geseran jari untuk menggulir tidak dihitung sebagai pencetan.
          if (e.delta < 8 && !sini) pergi(ke);
        }}
      >
        <boxGeometry args={ukuran} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} transparent opacity={0} />
      </mesh>
      {sorot && !sini && (
        <Html position={atas} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <span className="label-benda">{nama}</span>
        </Html>
      )}
    </group>
  );
}

const PINTU: [string, string, string][] = [
  ["laptop", "/projects", "Proyek"],
  ["bingkai", "/about", "Tentang saya"],
  ["kamera", "/gallery", "Galeri"],
  ["kotakpos", "/contact", "Kontak"],
  ["papan", "/gallery", "Galeri"],
  ["paper", "/projects#paper", "Paper AI lintas bidang"],
  ["spk", "/projects#spk", "SPK kredit mikro"],
  ["tomat", "/projects#tomat", "Deteksi penyakit tomat"],
  ["unscoot", "/projects#unscoot", "UnScoot"],
  ["fitbot", "/projects#fitbot", "FitBotAI"],
  ["cuaca", "/projects#cuaca", "Prediksi cuaca Jakarta"],
  ["absensi", "/projects#absensi", "Absensi wajah"],
  ["portfolio", "/projects#portfolio", "Website portfolio"],
];
const LANTAI = -3.06;

/** Cahaya untuk benda yang bergerak. Benda lain sudah membawa cahayanya sendiri. */
function Cahaya() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#c9d2ea", 1.9]} />
      <directionalLight position={[-10.4, 4.6, 5.2]} intensity={2.1} color="#fff1e0" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.012} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-3, 3, 2.6, -2.6, 0.5, 12]} />
        <object3D attach="target" position={[-7, -1.2, 0.7]} />
      </directionalLight>
    </>
  );
}

function Kucing({ isi, diam }: { isi: Isi; diam: boolean }) {
  const g = useRef<THREE.Group>(null);
  const lompat = useRef(1);
  const { min, max } = BAGIAN.kucing;
  const p: V3 = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
  useFrame(({ clock }, dt) => {
    if (diam || !g.current) return;
    lompat.current = Math.min(1, lompat.current + dt * 1.9);
    const l = Math.sin(lompat.current * Math.PI);
    g.current.scale.set(1 - l * 0.05, 1 + Math.sin(clock.elapsedTime * 1.7) * 0.016 + l * 0.1, 1 - l * 0.05);
    g.current.position.y = p[1] + l * 0.4;
  });
  return (
    <group
      ref={g}
      position={p}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 8) lompat.current = 0;
      }}
    >
      <mesh geometry={isi.bagian.kucing} material={isi.benda} position={[-p[0], -p[1], -p[2]]} raycast={() => null} />
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[1.6, 0.8, 1]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} transparent opacity={0} />
      </mesh>
    </group>
  );
}

/** Jarum jam dinding, menunjukkan waktu Indonesia bagian barat. */
function Jarum() {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    const s = (Date.now() / 1000 + 7 * 3600) % 43200;
    g.current?.children.forEach((c, i) => (c.rotation.z = -[s / 43200, (s % 3600) / 3600, Math.floor(s % 60) / 60][i] * Math.PI * 2));
  });
  return (
    <group ref={g} position={[8.6, 5.15, -2.88]}>
      {([[0.07, 0.48, 0.2, 0.13, W.tinta], [0.05, 0.7, 0.3, 0.15, W.tinta], [0.02, 0.8, 0.28, 0.17, W.pos]] as const).map(([l, t, y, z, w], i) => (
        <group key={i} position={[0, 0, z]}>
          <mesh position={[0, y, 0]}>
            <boxGeometry args={[l, t, 0.016]} />
            <meshBasicMaterial color={w} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function IsiRuang({ isi, jalur, pergi, diam }: { isi: Isi; jalur: string; pergi: (ke: string) => void; diam: boolean }) {
  const lama = useRef("");
  useFrame(({ scene }) => {
    if (scene.background !== isi.warna) scene.background = isi.warna;
    if (lama.current === guliran.warna) return;
    lama.current = guliran.warna;
    isi.warna.set(guliran.warna);
  });
  return (
    <group>
      {isi.dinding.map((d, i) => (
        <mesh key={i} geometry={d.geo} material={d.bahan} raycast={() => null} />
      ))}
      <mesh geometry={isi.bagian.statis} material={isi.benda} raycast={() => null} />
      {PINTU.map(([id, ke, nama]) => (
        <Pintu key={id} id={id} ke={ke} nama={nama} isi={isi} jalur={jalur} pergi={pergi} />
      ))}
      <Cahaya />
      <group position={[-7.0, LANTAI + 1.64, 0.7]}>
        <Hujan diam={diam} />
      </group>
      <group position={[2.5, 0, 1.35]} rotation={[0, -0.16, 0]} scale={0.82}>
        <Lanskap diam={diam} />
      </group>
      <Jarum />
      <Kucing isi={isi} diam={diam} />
    </group>
  );
}

/** Mengunduh ruangan sekali saja. */
export function useIsi() {
  const gl = useThree((s) => s.gl);
  const [isi, setIsi] = useState<Isi | null>(null);
  useEffect(() => {
    let batal = false;
    muatRuangan(window.innerWidth < 900, Math.min(4, gl.capabilities.getMaxAnisotropy()))
      .then((x) => !batal && setIsi(x))
      .catch((e) => console.warn("Ruangan 3D gagal dimuat, gambar diam tetap dipakai.", e));
    return () => {
      batal = true;
    };
  }, [gl]);
  return isi;
}

/** Menghitung ulang bayangan hanya saat ada benda yang bergerak. */
function Bayangan() {
  useFrame(({ gl }) => {
    gl.shadowMap.autoUpdate = false;
    if (bayangan.sisa > 0) {
      bayangan.sisa--;
      gl.shadowMap.needsUpdate = true;
    }
  });
  return null;
}

function Siap({ lapor }: { lapor: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) lapor();
  });
  return null;
}

interface PropsDunia {
  jalur: string;
  pergi: (ke: string) => void;
  aktif: boolean;
  diam: boolean;
  siap: boolean;
  lapor: () => void;
}

function Ruangan({ jalur, pergi, diam, lapor }: Pick<PropsDunia, "jalur" | "pergi" | "diam" | "lapor">) {
  const isi = useIsi();
  if (!isi) return null;
  return (
    <>
      <IsiRuang isi={isi} jalur={jalur} pergi={pergi} diam={diam} />
      <Siap lapor={lapor} />
    </>
  );
}

export const GL = { antialias: true, alpha: false, toneMapping: THREE.NoToneMapping };

export default function Dunia({ jalur, pergi, aktif, diam, siap, lapor }: PropsDunia) {
  return (
    <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: siap ? 1 : 0 }}>
      <Canvas shadows="percentage" camera={{ fov: FOV, near: 2, far: 90 }} dpr={[1, 1.75]} gl={GL} frameloop={aktif ? "always" : "never"} style={{ touchAction: "pan-y" }}>
        <Ruangan jalur={jalur} pergi={pergi} diam={diam} lapor={lapor} />
        <Bayangan />
        <AdaptiveDpr />
        <Juru jalur={jalur} diam={diam} />
      </Canvas>
    </div>
  );
}
