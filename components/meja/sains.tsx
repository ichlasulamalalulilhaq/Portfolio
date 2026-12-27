"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import hujan from "@/data/hujan.json";
import { langkah, LAJU, rugi } from "@/lib/lanskap";
import { lajuBelajar, latihan, tahunHujan } from "@/lib/simpan";
import { bayangan, Kotak, useLukisan, W } from "./dasar";

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const KOTAK = 0.31;
const TINGGI = 1.75;
const TERBESAR = Math.max(...hujan.hujan.flat());
const N = 60;

/** Curah hujan Jakarta per bulan, 2020 sampai 2024. Satu batang untuk satu bulan. */
export function Hujan({ diam }: { diam: boolean }) {
  const batang = useRef<THREE.InstancedMesh>(null);
  const kini = useRef<Float32Array>(new Float32Array(N));
  const tahun = tahunHujan.useNilai();
  const [tunjuk, setTunjuk] = useState<number | null>(null);

  const alas = useLukisan(1300, 720, (c) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 1300, 720);
    c.fillStyle = W.tinta;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "700 40px 'Plus Jakarta Sans Variable', sans-serif";
    BULAN.forEach((b, i) => c.fillText(b[0], 90 + i * 93.6, 660));
    c.font = "700 32px 'Plus Jakarta Sans Variable', sans-serif";
    hujan.tahun.forEach((t, i) => c.fillText(String(t), 1228, 96 + i * 108));
  });

  const nilai = useMemo(() => hujan.hujan.flat(), []);
  const warna = useMemo(() => {
    // Satu warna dari muda ke tua: makin tua makin banyak hujan.
    const [a, b, c] = ["#a9c8fb", "#2f62dd", "#14286b"].map((w) => new THREE.Color(w));
    return nilai.map((v) => {
      const t = v / TERBESAR;
      return t < 0.55 ? a.clone().lerp(b, t / 0.55) : b.clone().lerp(c, (t - 0.55) / 0.45);
    });
  }, [nilai]);

  useEffect(() => {
    nilai.forEach((_, i) => batang.current?.setColorAt(i, warna[i]));
    if (batang.current?.instanceColor) batang.current.instanceColor.needsUpdate = true;
  }, [nilai, warna]);

  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, dt) => {
    const m = batang.current;
    if (!m) return;
    const a = diam ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 6);
    let gerak = false;
    for (let i = 0; i < N; i++) {
      const th = Math.floor(i / 12);
      const tuju = tahun === null || hujan.tahun[th] === tahun ? (nilai[i] / TERBESAR) * TINGGI : 0.025;
      const beda = tuju - kini.current[i];
      if (Math.abs(beda) > 0.0008) {
        kini.current[i] += beda * a;
        gerak = true;
      }
      o.position.set(((i % 12) - 5.5) * KOTAK - 0.14, 0, (th - 2) * KOTAK * 1.16 - 0.12);
      o.scale.set(1, Math.max(0.01, kini.current[i]), 1);
      o.updateMatrix();
      if (gerak) m.setMatrixAt(i, o.matrix);
    }
    if (gerak) {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      bayangan.sisa = 3;
    }
  });
  const kotak = useMemo(() => new THREE.BoxGeometry(KOTAK * 0.8, 1, KOTAK * 0.86).translate(0, 0.5, 0), []);

  return (
    <group>
      <Kotak u={[4.36, 0.14, 2.46]} p={[0, -0.07, 0]} w={W.putih} bulat={0.05} />
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.3, 2.38]} />
        <meshStandardMaterial map={alas} roughness={0.8} />
      </mesh>
      <instancedMesh
        ref={batang}
        args={[kotak, undefined, N]}
        castShadow
        receiveShadow
        onPointerMove={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined) setTunjuk(e.instanceId);
        }}
        onPointerDown={(e) => e.instanceId !== undefined && setTunjuk(e.instanceId)}
        onPointerOut={() => setTunjuk(null)}
      >
        <meshStandardMaterial roughness={0.42} />
      </instancedMesh>
      {tunjuk !== null && (
        <Html
          position={[((tunjuk % 12) - 5.5) * KOTAK - 0.14, (nilai[tunjuk] / TERBESAR) * TINGGI + 0.24, (Math.floor(tunjuk / 12) - 2) * KOTAK * 1.16 - 0.12]}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: "none" }}
        >
          <span className="label-benda">
            {BULAN[tunjuk % 12]} {hujan.tahun[Math.floor(tunjuk / 12)]}: {nilai[tunjuk]} mm
          </span>
        </Html>
      )}
    </group>
  );
}

const L = 2.2;
const T = 0.6;
const titik = (x: number, y: number, naik = 0) => new THREE.Vector3((x * L) / 2, rugi(x, y) * T - 0.02 + naik, (y * L) / 2);
const AWAL: [number, number][] = [[-0.15, 0.92], [0.9, -0.75], [0.1, -0.9]];
const JEJAK = 42;

/** Garis setinggi yang sama di permukaan (marching squares). */
function kontur(tingkat: number[]) {
  const n = 72;
  const p: number[] = [];
  const v = (i: number) => (i / n) * 2 - 1;
  for (const t of tingkat)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const s = [[v(i), v(j)], [v(i + 1), v(j)], [v(i + 1), v(j + 1)], [v(i), v(j + 1)]];
        const r = s.map(([a, b]) => rugi(a, b) - t);
        const x: THREE.Vector3[] = [];
        for (let k = 0; k < 4; k++) {
          const m = (k + 1) % 4;
          if (r[k] < 0 !== r[m] < 0) {
            const f = r[k] / (r[k] - r[m]);
            x.push(titik(s[k][0] + (s[m][0] - s[k][0]) * f, s[k][1] + (s[m][1] - s[k][1]) * f, 0.006));
          }
        }
        if (x.length >= 2) p.push(...x[0].toArray(), ...x[1].toArray());
      }
  return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
}

/** Permukaan kesalahan dan bola yang menuruninya dengan gradient descent sungguhan. */
export function Lanskap({ diam }: { diam: boolean }) {
  const laju = lajuBelajar.useNilai();
  const bola = useRef<THREE.Mesh>(null);
  const jejak = useRef<THREE.InstancedMesh>(null);
  const k = useRef({ a: AWAL[0], b: AWAL[0], t: 0, n: 0, mulai: 0, jeda: 0, jejak: 0 });
  const o = useMemo(() => new THREE.Object3D(), []);

  const { muka, garis, sisi } = useMemo(() => {
    const n = 90;
    const muka = new THREE.PlaneGeometry(L, L, n, n).rotateX(-Math.PI / 2);
    const p = muka.attributes.position;
    const w: number[] = [];
    // Satu warna dari tua (kesalahan kecil) ke muda (kesalahan besar).
    const [c1, c2, c3] = ["#0b5a52", "#23a58e", "#c9f1e4"].map((h) => new THREE.Color(h));
    for (let i = 0; i < p.count; i++) {
      const r = rugi((p.getX(i) / L) * 2, (p.getZ(i) / L) * 2);
      p.setY(i, r * T - 0.02);
      const t = Math.min(1, (r - 0.09) / 0.95);
      w.push(...(t < 0.45 ? c1.clone().lerp(c2, t / 0.45) : c2.clone().lerp(c3, (t - 0.45) / 0.55)).toArray());
    }
    muka.setAttribute("color", new THREE.Float32BufferAttribute(w, 3));
    muka.computeVertexNormals();
    // Dinding samping supaya permukaan terlihat sebagai balok padat.
    const q: number[] = [];
    const tepi = (f: (u: number) => [number, number]) => {
      for (let i = 0; i < n; i++) {
        const [A, B] = [titik(...f((i / n) * 2 - 1)), titik(...f(((i + 1) / n) * 2 - 1))];
        q.push(A.x, 0, A.z, B.x, 0, B.z, B.x, B.y, B.z, A.x, 0, A.z, B.x, B.y, B.z, A.x, A.y, A.z);
      }
    };
    tepi((u) => [u, 1]);
    tepi((u) => [1, -u]);
    tepi((u) => [-u, -1]);
    tepi((u) => [-1, u]);
    const sisi = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(q, 3));
    sisi.computeVertexNormals();
    return { muka, garis: kontur([0.16, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88, 1.0, 1.12]), sisi };
  }, []);

  useEffect(() => {
    // Mengganti laju belajar mengulang latihan dari titik awal.
    const m = k.current.mulai;
    Object.assign(k.current, { a: AWAL[m], b: AWAL[m], t: 0, n: 0, jeda: 0, jejak: 0 });
    latihan.tulis({ langkah: 0, rugi: rugi(...AWAL[m]) });
  }, [laju]);

  useFrame((_, dt) => {
    const s = k.current;
    if (!bola.current || !jejak.current) return;
    const durasi = laju === "besar" ? 0.42 : 0.24;
    s.t += diam ? 0 : Math.min(dt, 0.05) / durasi;
    if (s.t >= 1) {
      s.t = 0;
      s.a = s.b;
      const selesai = s.n >= JEJAK - 2 || (laju !== "besar" && s.n > 4 && Math.hypot(s.a[0] - langkah(...s.a, LAJU[laju])[0], s.a[1] - langkah(...s.a, LAJU[laju])[1]) < 0.0012);
      if (selesai && ++s.jeda > 8) {
        s.mulai = (s.mulai + 1) % AWAL.length;
        Object.assign(s, { a: AWAL[s.mulai], b: AWAL[s.mulai], n: 0, jeda: 0, jejak: 0 });
        latihan.tulis({ langkah: 0, rugi: rugi(...s.a) });
      } else if (!selesai) {
        s.b = langkah(...s.a, LAJU[laju]);
        s.n++;
        latihan.tulis({ langkah: s.n, rugi: rugi(...s.b) });
      }
    }
    const e = s.t * s.t * (3 - 2 * s.t);
    const x = s.a[0] + (s.b[0] - s.a[0]) * e;
    const y = s.a[1] + (s.b[1] - s.a[1]) * e;
    const lompat = Math.sin(e * Math.PI) * Math.min(0.5, Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) * 0.45);
    bola.current.position.copy(titik(x, y, 0.085 + lompat));
    if (s.jejak <= s.n) {
      o.position.copy(titik(...s.a, 0.018));
      o.scale.setScalar(1);
      o.updateMatrix();
      jejak.current.setMatrixAt(s.jejak, o.matrix);
      s.jejak = s.n + 1;
      jejak.current.count = s.jejak;
      jejak.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <Kotak u={[L + 0.24, 0.1, L + 0.24]} p={[0, 0.05, 0]} w={W.putih} bulat={0.04} />
      <group position={[0, 0.1, 0]}>
        <mesh geometry={muka} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.5} />
        </mesh>
        <mesh geometry={sisi} castShadow>
          <meshStandardMaterial color="#e9f7f2" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <lineSegments geometry={garis}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.6} />
        </lineSegments>
        <instancedMesh ref={jejak} args={[undefined, undefined, JEJAK]} frustumCulled={false}>
          <sphereGeometry args={[0.026, 14, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </instancedMesh>
        <mesh ref={bola}>
          <sphereGeometry args={[0.085, 32, 22]} />
          <meshStandardMaterial color={W.pos} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
