"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { Font, type FontData } from "three/examples/jsm/loaders/FontLoader.js";
import huruf from "@/data/huruf.json";
import { asset } from "@/lib/asset";
import { guliran } from "@/lib/adegan";
import { Kotak, Tabung, useLukisan, W, type V3 } from "./dasar";

export const LANTAI = -3.06;
const PUTIH = new THREE.Color("#ffffff");
const TUA = new THREE.Color("#7a8bc0");

/** Bidang satu warna dengan bayangan lembut di atasnya. Warnanya persis sama dengan latar halaman. */
function Bidang({ p, r, u, campur }: { p: V3; r?: V3; u: [number, number]; campur: number }) {
  const m = useRef<THREE.MeshBasicMaterial>(null);
  const lama = useRef("");
  useFrame(() => {
    if (!m.current || lama.current === guliran.warna) return;
    lama.current = guliran.warna;
    m.current.color.set(guliran.warna).lerp(campur > 0 ? PUTIH : TUA, Math.abs(campur));
  });
  return (
    <group position={p} rotation={r}>
      <mesh>
        <planeGeometry args={u} />
        <meshBasicMaterial ref={m} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.004]} receiveShadow>
        <planeGeometry args={u} />
        <shadowMaterial color="#13235b" opacity={0.15} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Ruangan: dinding dan lantai polos, lis putih, dan jendela ke arah gunung. */
export function Ruang() {
  return (
    <group>
      <Bidang p={[1, LANTAI, 12]} r={[-Math.PI / 2, 0, 0]} u={[44, 30]} campur={0.34} />
      <Bidang p={[1, 7, -3]} u={[44, 21]} campur={0} />
      <Bidang p={[-10.4, 7, 12]} r={[0, Math.PI / 2, 0]} u={[30, 21]} campur={-0.07} />
      <Bidang p={[12.8, 7, 12]} r={[0, -Math.PI / 2, 0]} u={[30, 21]} campur={-0.07} />
      <Kotak u={[23.2, 0.36, 0.12]} p={[1.2, LANTAI + 0.18, -2.94]} w={W.putih} bulat={0.03} />
      <Kotak u={[0.12, 0.36, 26]} p={[-10.34, LANTAI + 0.18, 10]} w={W.putih} bulat={0.03} />
      <Kotak u={[0.12, 0.36, 26]} p={[12.74, LANTAI + 0.18, 10]} w={W.putih} bulat={0.03} />
      <group position={[-7.35, 3.1, -2.98]}>
        <Jendela />
      </group>
    </group>
  );
}

function Jendela() {
  const luar = useLukisan(720, 900, (c) => {
    c.fillStyle = W.jendela.langit;
    c.fillRect(0, 0, 720, 900);
    c.fillStyle = W.jendela.surya;
    c.beginPath();
    c.arc(520, 260, 92, 0, 7);
    c.fill();
    c.fillStyle = W.jendela.gunung;
    c.beginPath();
    c.moveTo(-40, 640);
    c.quadraticCurveTo(170, 520, 262, 300);
    c.lineTo(304, 312);
    c.lineTo(340, 296);
    c.quadraticCurveTo(440, 520, 760, 640);
    c.lineTo(760, 900);
    c.lineTo(-40, 900);
    c.fill();
    c.fillStyle = W.jendela.bukit;
    c.beginPath();
    c.moveTo(-10, 660);
    c.quadraticCurveTo(200, 560, 420, 650);
    c.quadraticCurveTo(600, 580, 740, 640);
    c.lineTo(740, 900);
    c.lineTo(-10, 900);
    c.fill();
    for (const [x, y, s, w] of [[90, 760, 1, W.jendela.atap], [330, 800, 1.25, W.jendela.atapTua], [590, 770, 1.05, W.jendela.atap]] as const) {
      c.fillStyle = w;
      c.beginPath();
      c.moveTo(x - 110 * s, y);
      c.lineTo(x - 42 * s, y - 36 * s);
      c.lineTo(x - 24 * s, y - 88 * s);
      c.lineTo(x + 24 * s, y - 88 * s);
      c.lineTo(x + 42 * s, y - 36 * s);
      c.lineTo(x + 110 * s, y);
      c.fill();
      c.fillStyle = "#fff8ea";
      c.fillRect(x - 82 * s, y, 164 * s, 200);
    }
  });
  return (
    <group>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[3.5, 4.3]} />
        <meshBasicMaterial map={luar} toneMapped={false} />
      </mesh>
      <Kotak u={[0.2, 4.7, 0.24]} p={[-1.78, 0, 0.08]} w={W.putih} />
      <Kotak u={[0.2, 4.7, 0.24]} p={[1.78, 0, 0.08]} w={W.putih} />
      <Kotak u={[3.7, 0.2, 0.24]} p={[0, 2.2, 0.08]} w={W.putih} />
      <Kotak u={[4.1, 0.2, 0.6]} p={[0, -2.25, 0.24]} w={W.putih} />
      <Kotak u={[0.11, 4.4, 0.14]} p={[0, 0, 0.08]} w={W.putih} bulat={0.02} />
      <Kotak u={[3.5, 0.11, 0.14]} p={[0, 0.4, 0.08]} w={W.putih} bulat={0.02} />
    </group>
  );
}

/** Nama sebagai huruf timbul yang terpasang di dinding. */
export function PapanNama() {
  const baris = useMemo(() => {
    const font = new Font(huruf as unknown as FontData);
    return ["Ichlasul Amal", "Al Ulil Haq"].map((t) => {
      const g = new TextGeometry(t, { font, size: 1.32, depth: 0.14, curveSegments: 10, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.03, bevelSegments: 3 });
      g.computeBoundingBox();
      return g;
    });
  }, []);
  return (
    <group position={[-4.25, 4.75, -2.95]}>
      {baris.map((g, i) => (
        <mesh key={i} geometry={g} position={[0, -i * 1.55, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={W.tinta} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

const FOTO = ["17.59.03", "18.00.07", "18.00.23", "17.59.47", "18.05.04", "17.59.27"].map((j) => asset(`/images/gallery/WhatsApp Image 2026-06-26 at ${j}.jpeg`));
const LETAK: [number, number, number, number][] = [
  [-2.0, 1.0, 0.05, 1.18], [0.25, 1.12, -0.04, 1.12], [2.25, 0.85, 0.06, 1.05],
  [-1.75, -1.05, -0.06, 1.05], [0.35, -0.98, 0.04, 1.15], [2.3, -1.1, -0.05, 1.05],
];

/** Papan gabus berisi foto, di dinding kiri. */
export function PapanFoto() {
  const foto = useTexture(FOTO, (ts) => {
    for (const t of Array.isArray(ts) ? ts : [ts]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const i = t.image as { width: number; height: number };
      const r = i.width / i.height / 1.4;
      t.repeat.set(r > 1 ? 1 / r : 1, r > 1 ? 1 : r);
      t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2);
    }
  });
  return (
    <group>
      <Kotak u={[7.3, 4.7, 0.14]} w={W.putih} bulat={0.05} />
      <Kotak u={[6.95, 4.35, 0.06]} p={[0, 0, 0.07]} w="#dcae7c" bulat={0.01} kasar={1} />
      {LETAK.map(([x, y, r, s], i) => (
        <group key={i} position={[x, y, 0.12 + i * 0.006]} rotation={[0, 0, r]} scale={s}>
          <Kotak u={[1.86, 1.52, 0.02]} w="#ffffff" bulat={0.006} />
          <mesh position={[0, 0.08, 0.0115]}>
            <planeGeometry args={[1.72, 1.23]} />
            <meshStandardMaterial map={foto[i]} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.68, 0.06]} castShadow>
            <sphereGeometry args={[0.065, 18, 12]} />
            <meshStandardMaterial color={[W.pos, W.biru, W.kuning][i % 3]} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Jam dinding yang menunjukkan waktu Indonesia bagian barat. */
export function Jam() {
  const jam = useRef<THREE.Group>(null);
  const menit = useRef<THREE.Group>(null);
  const detik = useRef<THREE.Group>(null);
  useFrame(() => {
    const s = (Date.now() / 1000 + 7 * 3600) % 43200;
    if (jam.current) jam.current.rotation.z = (-s / 43200) * Math.PI * 2;
    if (menit.current) menit.current.rotation.z = (-(s % 3600) / 3600) * Math.PI * 2;
    if (detik.current) detik.current.rotation.z = (-Math.floor(s % 60) / 60) * Math.PI * 2;
  });
  return (
    <group>
      <Tabung a={1.0} t={0.2} r={[Math.PI / 2, 0, 0]} w={W.pos} kasar={0.4} sisi={72} />
      <Tabung a={0.88} t={0.02} p={[0, 0, 0.1]} r={[Math.PI / 2, 0, 0]} w={W.putih} sisi={72} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const u = i % 3 ? 0.08 : 0.16;
        return <Kotak key={i} u={[0.045, u, 0.02]} p={[Math.sin(a) * (0.79 - u / 2), Math.cos(a) * (0.79 - u / 2), 0.12]} r={[0, 0, -a]} w={W.tinta} bulat={0.008} />;
      })}
      <group ref={jam} userData={{ id: "-" }} position={[0, 0, 0.13]}>
        <Kotak u={[0.07, 0.48, 0.02]} p={[0, 0.2, 0]} w={W.tinta} bulat={0.008} />
      </group>
      <group ref={menit} userData={{ id: "-" }} position={[0, 0, 0.15]}>
        <Kotak u={[0.05, 0.7, 0.02]} p={[0, 0.3, 0]} w={W.tinta} bulat={0.008} />
      </group>
      <group ref={detik} userData={{ id: "-" }} position={[0, 0, 0.17]}>
        <Kotak u={[0.02, 0.8, 0.012]} p={[0, 0.28, 0]} w={W.pos} bulat={0.004} />
      </group>
    </group>
  );
}

export const LUBANG = { l: 1.62, t: 1.62 };

/** Rak tiga kali tiga. Isi tiap kotak ditaruh lewat `Pintu` di Dunia. */
export function Rak() {
  const { l, t } = LUBANG;
  const lebar = l * 3 + 0.12 * 4;
  const tinggi = t * 3 + 0.12 * 4;
  const warna = [0, 1, 2, 3, 0, 1, 2, 3, 0].map((i) => W.rak[i]);
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <Kotak key={`t${i}`} u={[0.12, tinggi - 0.02, 1.5]} p={[-lebar / 2 + 0.06 + i * (l + 0.12), tinggi / 2, 0]} w={W.putih} bulat={0.02} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Kotak key={`d${i}`} u={[lebar - 0.03, 0.12, 1.47]} p={[0, 0.06 + i * (t + 0.12), 0]} w={W.putih} bulat={0.02} />
      ))}
      {warna.map((w, i) => (
        <mesh key={i} position={[((i % 3) - 1) * (l + 0.12), 0.12 + t / 2 + (2 - Math.floor(i / 3)) * (t + 0.12), -0.7]} receiveShadow>
          <planeGeometry args={[l, t]} />
          <meshStandardMaterial color={w} emissive={w} emissiveIntensity={0.28} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

export function letakRak(i: number): V3 {
  const { l, t } = LUBANG;
  return [((i % 3) - 1) * (l + 0.12), 0.125 + (2 - Math.floor(i / 3)) * (t + 0.12), 0.02];
}
