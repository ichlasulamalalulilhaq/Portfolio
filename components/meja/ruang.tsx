"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { Font, type FontData } from "three/examples/jsm/loaders/FontLoader.js";
import huruf from "@/data/huruf.json";
import { asset } from "@/lib/asset";
import { Batang, Kotak, Tabung, useLukisan, W, type V3 } from "./dasar";

export const LANTAI = -3.06;
const DINDING = "#bfe1eb";

/** Ruangan: dinding, lantai tegel kunci, dan jendela ke arah gunung. */
export function Ruang() {
  const tegel = useLukisan(512, 512, (c) => {
    const ubin = (ox: number, oy: number, genap: boolean) => {
      c.save();
      c.translate(ox, oy);
      c.fillStyle = genap ? "#f3f7f7" : "#e3eef1";
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = genap ? "#8cbccb" : "#a9cdd8";
      for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) {
        c.beginPath();
        c.arc(x, y, 74, 0, 7);
        c.fill();
      }
      c.fillStyle = "#f3f7f7";
      for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) {
        c.beginPath();
        c.arc(x, y, 44, 0, 7);
        c.fill();
      }
      c.translate(128, 128);
      c.fillStyle = genap ? "#efb96a" : "#8cbccb";
      for (let k = 0; k < 4; k++) {
        c.rotate(Math.PI / 2);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(34, -40, 0, -88);
        c.quadraticCurveTo(-34, -40, 0, 0);
        c.fill();
      }
      c.restore();
      c.strokeStyle = "#cfdfe4";
      c.lineWidth = 3;
      c.strokeRect(ox, oy, 256, 256);
    };
    ubin(0, 0, true);
    ubin(256, 0, false);
    ubin(0, 256, false);
    ubin(256, 256, true);
  }, [13, 8]);
  return (
    <group>
      <mesh position={[1, LANTAI, 7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32.5, 20]} />
        <meshStandardMaterial map={tegel} roughness={0.55} />
      </mesh>
      <mesh position={[1, 5, -3]} receiveShadow>
        <planeGeometry args={[44, 17]} />
        <meshStandardMaterial color={DINDING} roughness={0.95} />
      </mesh>
      <mesh position={[-9.6, 5, 7]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[20, 17]} />
        <meshStandardMaterial color="#d3ebf1" roughness={0.95} />
      </mesh>
      <mesh position={[12.6, 5, 7]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[20, 17]} />
        <meshStandardMaterial color={DINDING} roughness={0.95} />
      </mesh>
      <Kotak u={[22.4, 0.44, 0.14]} p={[1.5, LANTAI + 0.22, -2.94]} w={W.putih} bulat={0.03} />
      <Kotak u={[0.14, 0.44, 20]} p={[-9.54, LANTAI + 0.22, 7]} w={W.putih} bulat={0.03} />
      <Kotak u={[0.14, 0.44, 20]} p={[12.54, LANTAI + 0.22, 7]} w={W.putih} bulat={0.03} />
      <group position={[-7.05, 2.35, -2.98]}>
        <Jendela />
      </group>
      <Tanaman p={[-7.5, LANTAI, -1.2]} />
      <Karpet />
    </group>
  );
}

function Jendela() {
  const luar = useLukisan(720, 900, (c) => {
    c.fillStyle = "#fdf1d3";
    c.fillRect(0, 0, 720, 900);
    c.fillStyle = "#fbd98f";
    c.beginPath();
    c.arc(520, 260, 92, 0, 7);
    c.fill();
    c.fillStyle = "#9dc6d6";
    c.beginPath();
    c.moveTo(-40, 640);
    c.quadraticCurveTo(170, 520, 262, 300);
    c.lineTo(304, 312);
    c.lineTo(340, 296);
    c.quadraticCurveTo(440, 520, 760, 640);
    c.lineTo(760, 900);
    c.lineTo(-40, 900);
    c.fill();
    c.fillStyle = "#6fae8c";
    c.beginPath();
    c.moveTo(-10, 660);
    c.quadraticCurveTo(200, 560, 420, 650);
    c.quadraticCurveTo(600, 580, 740, 640);
    c.lineTo(740, 900);
    c.lineTo(-10, 900);
    c.fill();
    for (const [x, y, s, w] of [[90, 760, 1, "#d9653a"], [330, 800, 1.25, "#c9552c"], [590, 770, 1.05, "#d9653a"]] as const) {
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

function Tanaman({ p }: { p: V3 }) {
  const daun = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.62, 0.5, 0.62, 1.5, 0, 2.3);
    s.bezierCurveTo(-0.62, 1.5, -0.62, 0.5, 0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 22 });
    const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) + a.getY(i) ** 2 * 0.2 + Math.abs(a.getX(i)) * 0.42);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={p}>
      <Tabung a={0.72} b={0.54} t={1.05} p={[0, 0.53, 0]} w={W.kuning} kasar={0.5} sisi={48} />
      <Tabung a={0.66} t={0.03} p={[0, 1.05, 0]} w="#6b4a35" kasar={1} />
      {Array.from({ length: 11 }, (_, i) => {
        const s = i * 2.399;
        const miring = 0.28 + (i % 4) * 0.17;
        const t = 1.0 + ((i * 5) % 4) * 0.32;
        const arah = new THREE.Vector3(Math.sin(s) * Math.sin(miring), Math.cos(miring), Math.cos(s) * Math.sin(miring)).multiplyScalar(t);
        return (
          <group key={i} position={[0, 1.02, 0]}>
            <Batang a={[0, 0, 0]} b={[arah.x, arah.y, arah.z]} tebal={0.03} w="#5c9a5e" />
            <mesh geometry={daun} position={arah} rotation={[miring + 0.25, s, 0, "YXZ"]} scale={0.62 + ((i * 3) % 4) * 0.09} castShadow receiveShadow>
              <meshStandardMaterial color={["#3f9160", "#4ea26c", "#34805a"][i % 3]} roughness={0.6} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Karpet() {
  return (
    <group position={[1.2, LANTAI, 3.6]}>
      {[[5.0, W.pos], [4.55, "#fbf3e4"], [3.9, "#f6bd4b"], [3.35, "#fbf3e4"]].map(([r, w], i) => (
        <mesh key={i} position={[0, 0.012 + i * 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.52, 1]} receiveShadow>
          <circleGeometry args={[r as number, 72]} />
          <meshStandardMaterial color={w as string} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/** Nama sebagai huruf timbul yang terpasang di dinding. */
export function PapanNama() {
  const baris = useMemo(() => {
    const font = new Font(huruf as unknown as FontData);
    return ["Ichlasul Amal", "Al Ulil Haq"].map((t) => {
      const g = new TextGeometry(t, { font, size: 1.32, depth: 0.26, curveSegments: 10, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.03, bevelSegments: 3 });
      g.computeBoundingBox();
      return g;
    });
  }, []);
  return (
    <group position={[-4.25, 4.75, -2.95]}>
      {baris.map((g, i) => (
        <mesh key={i} geometry={g} position={[0, -i * 1.55, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={i ? W.pos : W.tinta} roughness={0.45} />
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
      <group ref={jam} position={[0, 0, 0.13]}>
        <Kotak u={[0.07, 0.48, 0.02]} p={[0, 0.2, 0]} w={W.tinta} bulat={0.008} />
      </group>
      <group ref={menit} position={[0, 0, 0.15]}>
        <Kotak u={[0.05, 0.7, 0.02]} p={[0, 0.3, 0]} w={W.tinta} bulat={0.008} />
      </group>
      <group ref={detik} position={[0, 0, 0.17]}>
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
  const warna = ["#f9d58b", "#c9e2c2", "#f7c4aa", "#f7c4aa", "#f9d58b", "#c9e2c2", "#c9e2c2", "#f7c4aa", "#f9d58b"];
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <Kotak key={`t${i}`} u={[0.12, tinggi, 1.5]} p={[-lebar / 2 + 0.06 + i * (l + 0.12), tinggi / 2, 0]} w={W.putih} bulat={0.02} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Kotak key={`d${i}`} u={[lebar, 0.12, 1.5]} p={[0, 0.06 + i * (t + 0.12), 0]} w={W.putih} bulat={0.02} />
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
