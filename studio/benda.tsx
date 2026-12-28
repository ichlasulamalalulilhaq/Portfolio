"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Instance, Instances, useTexture } from "@react-three/drei";
import * as THREE from "three";
import data from "@/data/jaringan.json";
import { asset } from "@/lib/asset";
import { Batang, Kotak, Tabung, useLukisan, W, type V3 } from "./dasar";

const HURUF = "'Plus Jakarta Sans Variable', sans-serif";

export function Laptop() {
  const layar = useLukisan(1280, 800, (c) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 1280, 800);
    c.fillStyle = W.tinta;
    c.fillRect(0, 0, 1280, 74);
    c.fillStyle = "#fff";
    c.font = `600 30px ${HURUF}`;
    c.fillText("Peta pengaruh paper AI", 36, 48);
    const warna = [W.biru, W.daun, W.pos];
    const t = (i: number) => {
      const s = data.simpul[i] as unknown as number[];
      return [440 + s[4] * 82, 440 - s[5] * 82] as const;
    };
    c.globalAlpha = 0.16;
    c.strokeStyle = W.tinta;
    c.lineWidth = 1.5;
    c.beginPath();
    for (const [a, b] of data.garis) {
      c.moveTo(...t(a));
      c.lineTo(...t(b));
    }
    c.stroke();
    c.globalAlpha = 1;
    data.simpul.forEach((s, i) => {
      const [x, y] = t(i);
      c.fillStyle = warna[s[2] as number];
      c.beginPath();
      c.arc(x, y, (s[3] as number) * 72, 0, 7);
      c.fill();
    });
    [0.94, 0.72, 0.6, 0.47, 0.33, 0.22].forEach((v, i) => {
      c.fillStyle = "#e4eff3";
      c.fillRect(900, 170 + i * 92, 330, 40);
      c.fillStyle = i === 0 ? W.pos : W.biru;
      c.fillRect(900, 170 + i * 92, 330 * v, 40);
    });
  });
  const tombol = useMemo(() => {
    const o: V3[] = [];
    for (let b = 0; b < 5; b++) for (let k = 0; k < 13; k++) o.push([-1.08 + k * 0.18, 0.118, -0.5 + b * 0.17]);
    return o;
  }, []);
  return (
    <group>
      <Kotak u={[2.7, 0.11, 1.8]} p={[0, 0.055, 0]} w="#dfe6ea" bulat={0.05} kasar={0.35} logam={0.35} />
      <Instances limit={70} receiveShadow>
        <boxGeometry args={[0.145, 0.022, 0.135]} />
        <meshStandardMaterial roughness={0.7} />
        {tombol.map((p, i) => (
          <Instance key={i} position={p} color={i === 38 ? W.pos : W.tinta} />
        ))}
      </Instances>
      <Kotak u={[0.9, 0.012, 0.42]} p={[0, 0.113, 0.6]} w="#c9d3d9" kasar={0.4} />
      <group position={[0, 0.1, -0.88]} rotation={[-0.24, 0, 0]}>
        <Kotak u={[2.7, 1.76, 0.07]} p={[0, 0.88, 0]} w="#dfe6ea" bulat={0.035} kasar={0.35} logam={0.35} />
        <mesh position={[0, 0.89, 0.037]}>
          <planeGeometry args={[2.56, 1.6]} />
          <meshBasicMaterial map={layar} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export function Bingkai() {
  const potret = useTexture(asset("/images/avatar_transparent.png"), (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  });
  const img = potret.image as { width: number; height: number };
  // Potret dipotong setinggi dada supaya wajah terbaca di dalam bingkai.
  const lebar = 1.3;
  const tinggi = 1.62;
  const latar = useMemo(() => {
    const t = potret.clone();
    const rasio = img.width / img.height;
    t.repeat.set(0.74, (0.74 * rasio * tinggi) / lebar);
    t.offset.set(0.13, 1 - t.repeat.y - 0.0);
    t.needsUpdate = true;
    return t;
  }, [potret, img.width, img.height]);
  return (
    <group rotation={[-0.16, 0, 0]}>
      <Kotak u={[1.72, 2.06, 0.1]} p={[0, 1.03, 0]} w={W.tinta} bulat={0.045} kasar={0.45} />
      <Kotak u={[1.54, 1.88, 0.03]} p={[0, 1.03, 0.045]} w={W.putih} bulat={0.01} />
      <mesh position={[0, 1.03, 0.064]}>
        <planeGeometry args={[lebar, tinggi]} />
        <meshStandardMaterial color={W.kuning} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.03, 0.068]}>
        <planeGeometry args={[lebar, tinggi]} />
        <meshStandardMaterial map={latar} transparent roughness={0.85} />
      </mesh>
      <Batang a={[0, 1.2, -0.06]} b={[0, 0.12, -0.72]} tebal={0.04} w={W.tinta} />
    </group>
  );
}

const FOTO = ["17.59.03", "18.00.23", "18.02.28"].map((j) => asset(`/images/gallery/WhatsApp Image 2026-06-26 at ${j}.jpeg`));

function Cetakan({ t, p, r }: { t: THREE.Texture; p: V3; r: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Kotak u={[1.3, 0.018, 1.06]} w={W.putih} bulat={0.006} />
      <mesh position={[0, 0.0105, -0.05]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.16, 0.8]} />
        <meshStandardMaterial map={t} roughness={0.6} />
      </mesh>
    </group>
  );
}

export function Kamera() {
  const foto = useTexture(FOTO, (ts) => {
    for (const t of Array.isArray(ts) ? ts : [ts]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const i = t.image as { width: number; height: number };
      const r = i.width / i.height / 1.45;
      if (r > 1) {
        t.repeat.set(1 / r, 1);
        t.offset.set((1 - 1 / r) / 2, 0);
      } else {
        t.repeat.set(1, r);
        t.offset.set(0, (1 - r) / 2);
      }
    }
  });
  return (
    <group>
      <Cetakan t={foto[0]} p={[-0.62, 0.012, 0.42]} r={0.28} />
      <Cetakan t={foto[1]} p={[0.42, 0.03, 0.62]} r={-0.16} />
      <group position={[0.05, 0, -0.42]} rotation={[0, 0.22, 0]}>
        <Kotak u={[1.36, 0.62, 0.42]} p={[0, 0.31, 0]} w={W.tinta} bulat={0.09} kasar={0.75} />
        <Kotak u={[1.36, 0.2, 0.43]} p={[0, 0.7, 0]} w="#e8edef" bulat={0.08} kasar={0.3} logam={0.3} />
        <Kotak u={[0.44, 0.18, 0.34]} p={[0, 0.85, 0]} w="#e8edef" bulat={0.05} kasar={0.3} logam={0.3} />
        <Tabung a={0.09} t={0.09} p={[0.46, 0.84, 0]} w={W.pos} />
        <Tabung a={0.12} t={0.08} p={[-0.44, 0.83, 0]} w="#b9c6cd" logam={0.5} kasar={0.3} />
        <Tabung a={0.3} t={0.2} p={[0, 0.38, 0.28]} r={[Math.PI / 2, 0, 0]} w="#dfe6ea" logam={0.4} kasar={0.3} />
        <Tabung a={0.26} t={0.2} p={[0, 0.38, 0.4]} r={[Math.PI / 2, 0, 0]} w={W.tinta} />
        <Tabung a={0.215} t={0.02} p={[0, 0.38, 0.5]} r={[Math.PI / 2, 0, 0]} w="#0b1230" kasar={0.3} />
        <mesh position={[0, 0.38, 0.48]} scale={[1, 1, 0.45]}>
          <sphereGeometry args={[0.18, 40, 24]} />
          <meshPhysicalMaterial color="#1f5f80" roughness={0.05} metalness={0.2} clearcoat={1} />
        </mesh>
        <Kotak u={[0.2, 0.1, 0.02]} p={[0.46, 0.68, 0.218]} w={W.kuning} bulat={0.02} />
      </group>
    </group>
  );
}

export function KotakPos() {
  const badan = useMemo(() => {
    const s = new THREE.Shape();
    const l = 0.6;
    s.moveTo(-l, 0);
    s.lineTo(l, 0);
    s.lineTo(l, 1.35);
    s.absarc(0, 1.35, l, 0, Math.PI, false);
    s.lineTo(-l, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.86, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 40 });
    g.translate(0, 0.05, -0.43);
    return g;
  }, []);
  const plat = useLukisan(512, 200, (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 512, 200);
    c.fillStyle = W.tinta;
    c.textAlign = "center";
    c.font = `800 104px ${HURUF}`;
    c.fillText("Surat", 256, 134);
  });
  return (
    <group>
      <Kotak u={[1.5, 0.16, 1.2]} p={[0, 0.08, 0]} w={W.tinta} bulat={0.05} />
      <mesh geometry={badan} position={[0, 0.16, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={W.pos} roughness={0.42} />
      </mesh>
      <Kotak u={[0.86, 0.13, 0.06]} p={[0, 1.5, 0.48]} w="#0c2435" bulat={0.03} />
      <Kotak u={[1.0, 0.07, 0.2]} p={[0, 1.62, 0.54]} r={[0.35, 0, 0]} w="#f06a2c" bulat={0.03} kasar={0.4} />
      <group position={[0.02, 1.52, 0.66]} rotation={[0.24, 0.05, 0.04]}>
        <Kotak u={[0.74, 0.02, 0.5]} w={W.putih} bulat={0.008} />
        <mesh position={[0.24, 0.0125, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.14, 0.17]} />
          <meshStandardMaterial color={W.biru} />
        </mesh>
      </group>
      <mesh position={[0, 0.98, 0.484]}>
        <planeGeometry args={[0.72, 0.28]} />
        <meshStandardMaterial map={plat} roughness={0.5} />
      </mesh>
      <Kotak u={[0.88, 0.5, 0.03]} p={[0, 0.52, 0.478]} w="#f06a2c" bulat={0.014} kasar={0.42} />
      <Tabung a={0.045} t={0.05} p={[0.33, 0.52, 0.5]} r={[Math.PI / 2, 0, 0]} w="#f4d58a" logam={0.6} kasar={0.3} />
    </group>
  );
}

const BUAH: [number, number, number, number, string][] = [
  [0.4, 0.98, 0.36, 0.2, W.tomat],
  [-0.32, 1.3, 0.42, 0.18, W.tomat],
  [0.2, 1.62, 0.36, 0.15, "#f08a35"],
  [-0.44, 0.9, 0.26, 0.17, W.tomat],
  [0.42, 1.52, -0.06, 0.15, W.tomat],
  [-0.1, 0.94, 0.42, 0.14, "#8fb04a"],
];

export function Tomat() {
  const g = useRef<THREE.Group>(null);
  const daun = useMemo(() => {
    // Satu helai daun tomat: bergerigi dan sedikit melengkung.
    const s = new THREE.Shape();
    const tepi = [0.0, 0.1, 0.075, 0.15, 0.11, 0.17, 0.12, 0.13, 0.07, 0.0];
    s.moveTo(0, 0);
    tepi.forEach((x, i) => s.lineTo(x, (i / 9) * 0.62));
    [...tepi].reverse().forEach((x, i) => s.lineTo(-x, ((9 - i) / 9) * 0.62));
    const f = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.006, bevelSegments: 2 });
    const p = f.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getY(i) ** 2 * 0.75 + Math.abs(p.getX(i)) * 0.35);
    f.computeVertexNormals();
    return f;
  }, []);
  // Daun majemuk: tiap tangkai membawa satu helai ujung dan dua pasang helai samping.
  const tangkai = useMemo(
    () =>
      Array.from({ length: 15 }, (_, i) => {
        const t = i / 14;
        return { y: 0.86 + t * 1.12, sudut: i * 2.399 + 0.4, naik: -0.12 - t * 0.75, s: 1.02 - t * 0.42, w: ["#3f9160", "#4ea26c", "#34805a"][i % 3] };
      }),
    [],
  );
  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.012;
  });
  return (
    <group>
      <Tabung a={0.52} b={0.38} t={0.62} p={[0, 0.31, 0]} w={W.putih} kasar={0.35} sisi={56} />
      <Tabung a={0.57} b={0.55} t={0.13} p={[0, 0.62, 0]} w={W.putih} kasar={0.35} sisi={56} />
      <Tabung a={0.49} t={0.02} p={[0, 0.685, 0]} w="#6b4a35" kasar={1} />
      <group ref={g} position={[0, 0, 0]}>
        <Batang a={[0, 0.6, 0]} b={[0.04, 1.35, 0.02]} tebal={0.035} w="#5c9a5e" />
        <Batang a={[0.04, 1.35, 0.02]} b={[-0.02, 2.0, -0.02]} tebal={0.026} w="#5c9a5e" />
        <Batang a={[0.02, 1.0, 0]} b={[0.32, 1.2, 0.24]} tebal={0.016} w="#5c9a5e" />
        <Batang a={[0.03, 1.2, 0]} b={[-0.3, 1.44, 0.2]} tebal={0.016} w="#5c9a5e" />
        {tangkai.map((k, i) => (
          <group key={i} position={[0, k.y, 0]} rotation={[k.naik, k.sudut, 0, "YXZ"]} scale={k.s}>
            <Batang a={[0, 0, 0]} b={[0, 0, 0.42]} tebal={0.012} w="#5c9a5e" />
            {([[0.4, 0, 1], [0.36, 1.05, 0.78], [0.36, -1.05, 0.78], [0.2, 1.2, 0.56], [0.2, -1.2, 0.56]] as const).map(([z, belok, besar], n) => (
              <mesh key={n} geometry={daun} position={[0, 0, z]} rotation={[Math.PI / 2, 0, -belok]} scale={besar} castShadow receiveShadow>
                <meshStandardMaterial color={k.w} roughness={0.7} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        ))}
        {BUAH.map(([x, y, z, s, w], i) => (
          <group key={i} position={[x, y, z]}>
            <mesh scale={[s, s * 0.88, s]} castShadow>
              <sphereGeometry args={[1, 36, 26]} />
              <meshPhysicalMaterial color={w} roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.25} />
            </mesh>
            {[0, 1, 2, 3, 4].map((k) => (
              <mesh key={k} position={[0, s * 0.86, 0]} rotation={[Math.PI / 2.3, 0, (k * Math.PI * 2) / 5, "YXZ"]} geometry={daun} scale={s * 1.25}>
                <meshStandardMaterial color="#4ea26c" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

export function Koin({ n, p }: { n: number; p?: V3 }) {
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => (
        <Tabung key={i} a={0.24} t={0.058} p={[Math.sin(i * 2.1) * 0.012, 0.03 + i * 0.062, Math.cos(i * 1.7) * 0.012]} w={i % 2 ? "#f2b43c" : "#f8c658"} logam={0.45} kasar={0.32} />
      ))}
    </group>
  );
}

/** Celengan koperasi: tumpukan koin di atas buku kas. */
export function BukuKoin() {
  return (
    <group>
      <Buku p={[0, 0, 0]} r={0.12} w={W.biru} />
      <Buku p={[0.03, 0.19, 0]} r={-0.1} w={W.kuning} kecil={0.92} />
      <Koin n={7} p={[-0.32, 0.38, 0.06]} />
      <Koin n={4} p={[0.22, 0.38, 0.16]} />
      <Koin n={2} p={[0.1, 0.38, -0.3]} />
    </group>
  );
}

export function Buku({ p, r, w, kecil = 1 }: { p: V3; r: number; w: string; kecil?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]} scale={[kecil, 1, kecil]}>
      <Kotak u={[1.5, 0.03, 1.08]} p={[0, 0.015, 0]} w={w} bulat={0.012} />
      <Kotak u={[1.43, 0.13, 1.0]} p={[0.01, 0.094, 0]} w="#f3f1ea" bulat={0.01} kasar={0.95} />
      <Kotak u={[1.5, 0.03, 1.08]} p={[0, 0.174, 0]} w={w} bulat={0.012} />
      <Kotak u={[0.05, 0.189, 1.08]} p={[-0.735, 0.095, 0]} w={w} bulat={0.02} />
    </group>
  );
}

export function Lampu() {
  return (
    <group>
      <Tabung a={0.42} b={0.46} t={0.09} p={[0, 0.045, 0]} w={W.pos} kasar={0.4} />
      <Batang a={[0, 0.08, 0]} b={[-0.42, 1.55, 0]} tebal={0.036} w={W.pos} />
      <Batang a={[-0.42, 1.55, 0]} b={[0.62, 2.55, 0.12]} tebal={0.036} w={W.pos} />
      <mesh position={[-0.42, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.085, 24, 16]} />
        <meshStandardMaterial color={W.tinta} roughness={0.4} />
      </mesh>
      <group position={[0.7, 2.46, 0.16]} rotation={[0.12, 0, 0.5]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.13, 0.42, 0.5, 48, 1, true]} />
          <meshStandardMaterial color={W.pos} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <Tabung a={0.13} t={0.08} p={[0, 0.27, 0]} w={W.pos} kasar={0.4} />
        <mesh position={[0, -0.13, 0]}>
          <sphereGeometry args={[0.16, 24, 16]} />
          <meshStandardMaterial color="#fff6dd" emissive="#ffdf9a" emissiveIntensity={0.9} />
        </mesh>
      </group>
    </group>
  );
}

export function Cangkir() {
  const pensil: [number, number, string][] = [[0.09, 0.14, W.pos], [-0.1, 0.02, W.kuning], [0.0, -0.13, W.biru]];
  return (
    <group>
      <mesh position={[0, 0.27, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.25, 0.22, 0.54, 44, 1, true]} />
        <meshStandardMaterial color={W.putih} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <Tabung a={0.22} t={0.03} p={[0, 0.02, 0]} w={W.putih} />
      {pensil.map(([x, z, w], i) => (
        <group key={i} position={[x * 0.9, 0.05, z * 0.9]} rotation={[z * 1.1, 0, -x * 1.6]}>
          <Tabung a={0.036} t={0.86} p={[0, 0.46, 0]} w={w} sisi={6} />
          <Tabung a={0.004} b={0.036} t={0.12} p={[0, 0.95, 0]} w="#f0d3a6" sisi={12} />
        </group>
      ))}
    </group>
  );
}

export function MejaKayu() {
  const kaki: [number, number][] = [[-3.8, -1.9], [3.8, -1.9], [-3.8, 1.9], [3.8, 1.9]];
  const serat = useLukisan(1024, 640, (c) => {
    c.fillStyle = W.kayu;
    c.fillRect(0, 0, 1024, 640);
    for (let i = 0; i < 150; i++) {
      const y = (i * 97.3) % 640;
      c.strokeStyle = i % 3 ? "rgba(176,122,66,.13)" : "rgba(255,236,206,.3)";
      c.lineWidth = 1 + (i % 4);
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(300, y + ((i * 13) % 17) - 8, 700, y - ((i * 7) % 15) + 7, 1024, y + ((i * 5) % 9) - 4);
      c.stroke();
    }
  });
  return (
    <group>
      <Kotak u={[8.8, 0.26, 4.9]} p={[0, -0.13, 0]} w={W.kayu} bulat={0.1} kasar={0.6} />
      <mesh position={[0, 0.0015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.56, 4.66]} />
        <meshStandardMaterial map={serat} roughness={0.6} />
      </mesh>
      <Kotak u={[7.4, 0.34, 3.7]} p={[0, -0.42, 0]} w="#d7a975" bulat={0.05} />
      {kaki.map(([x, z], i) => (
        <Batang key={i} a={[x * 0.95, -0.4, z * 0.94]} b={[x * 1.03, -2.95, z * 1.05]} tebal={0.12} w="#d7a975" />
      ))}
    </group>
  );
}
