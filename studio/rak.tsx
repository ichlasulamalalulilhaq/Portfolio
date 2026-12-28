"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { asset } from "@/lib/asset";
import { Koin, Tomat } from "./benda";
import { Batang, Kotak, Tabung, useLukisan, W, type V3 } from "./dasar";

/** Diagram batang yang tumbuh dari lembar paper. */
export function Paper() {
  const lembar = useLukisan(400, 520, (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 400, 520);
    c.fillStyle = W.tinta;
    c.fillRect(40, 40, 260, 20);
    c.fillRect(40, 70, 190, 20);
    c.fillStyle = "#c3d2da";
    for (let i = 0; i < 20; i++) if (i < 5 || i > 14) c.fillRect(40, 120 + i * 19, i % 5 === 4 ? 190 : 320, 7);
  });
  const batang: [number, number, number, string][] = [
    [-0.95, 0.6, 2.3, W.pos], [-0.48, 0.6, 1.75, W.biru], [0, 0.6, 1.4, W.biru], [0.48, 0.6, 1.05, W.daun], [0.95, 0.6, 0.65, W.daun],
    [-0.95, 0.05, 1.5, W.kuning], [-0.48, 0.05, 1.1, W.kuning], [0, 0.05, 0.8, W.kuning], [0.48, 0.05, 0.5, W.kuning], [0.95, 0.05, 0.35, W.kuning],
  ];
  return (
    <group rotation={[0, -0.32, 0]}>
      <Kotak u={[3.1, 0.05, 4]} p={[0.2, 0.025, 0.1]} r={[0, 0.12, 0]} w="#eef4f6" bulat={0.01} />
      <Kotak u={[3.1, 0.05, 4]} p={[-0.1, 0.075, 0]} r={[0, -0.07, 0]} w="#f6fafb" bulat={0.01} />
      <Kotak u={[3.1, 0.05, 4]} p={[0, 0.125, 0]} w="#ffffff" bulat={0.01} />
      <mesh position={[0, 0.152, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.04, 3.95]} />
        <meshStandardMaterial map={lembar} roughness={0.9} />
      </mesh>
      {batang.map(([x, z, t, w], i) => (
        <Kotak key={i} u={[0.36, t, 0.36]} p={[x, 0.15 + t / 2, z]} w={w} bulat={0.05} kasar={0.5} />
      ))}
    </group>
  );
}

function Piring({ x, y, children }: { x: number; y: number; children: React.ReactNode }) {
  return (
    <group position={[x, y, 0]}>
      {[0, 1, 2].map((i) => (
        <Batang key={i} a={[0, 1.15, 0]} b={[Math.sin(i * 2.09) * 0.72, 0.06, Math.cos(i * 2.09) * 0.72]} tebal={0.014} w={W.tinta} />
      ))}
      <Tabung a={0.8} b={0.62} t={0.13} w={W.pos} kasar={0.4} sisi={48} />
      {children}
    </group>
  );
}

/** Timbangan kebutuhan sosial dan risiko kredit. */
export function Neraca() {
  return (
    <group rotation={[0, -0.28, 0]}>
      <Tabung a={0.75} b={0.85} t={0.18} p={[0, 0.09, 0]} w={W.tinta} sisi={48} />
      <Batang a={[0, 0.1, 0]} b={[0, 2.75, 0]} tebal={0.07} w={W.tinta} />
      <mesh position={[0, 2.85, 0]} castShadow>
        <sphereGeometry args={[0.15, 24, 16]} />
        <meshStandardMaterial color={W.kuning} metalness={0.4} roughness={0.3} />
      </mesh>
      <Batang a={[-1.45, 2.5, 0]} b={[1.45, 2.78, 0]} tebal={0.055} w={W.tinta} />
      <Piring x={-1.45} y={1.35}>
        <Koin n={6} p={[-0.25, 0.07, 0.1]} />
        <Koin n={4} p={[0.3, 0.07, 0.16]} />
      </Piring>
      <Piring x={1.45} y={1.63}>
        <Kotak u={[0.66, 0.5, 0.56]} p={[0, 0.31, 0]} w={W.putih} bulat={0.03} />
        <mesh position={[0, 0.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.6, 0.4, 4]} />
          <meshStandardMaterial color={W.biru} roughness={0.6} flatShading />
        </mesh>
        <Kotak u={[0.16, 0.28, 0.03]} p={[0, 0.2, 0.285]} w={W.tinta} />
      </Piring>
    </group>
  );
}

function Sudut({ p, u, w, tebal = 0.018 }: { p: V3; u: number; w: string; tebal?: number }) {
  const h = u / 2;
  const s = u * 0.32;
  const garis: [V3, V3][] = [-1, 1].flatMap((x) =>
    [-1, 1].flatMap((y): [V3, V3][] => [
      [[x * h, y * h, 0], [x * (h - s), y * h, 0]],
      [[x * h, y * h, 0], [x * h, y * (h - s), 0]],
    ]),
  );
  return (
    <group position={p}>
      {garis.map(([a, b], i) => (
        <Batang key={i} a={a} b={b} tebal={tebal} w={w} />
      ))}
    </group>
  );
}

export function TomatTerdeteksi() {
  return (
    <group>
      <Tomat />
      <Sudut p={[0.4, 0.98, 0.62]} u={0.62} w={W.pos} />
      <Sudut p={[-0.32, 1.3, 0.66]} u={0.56} w={W.pos} />
      <Sudut p={[0.2, 1.62, 0.58]} u={0.48} w={W.tinta} />
    </group>
  );
}

function Roda({ x }: { x: number }) {
  return (
    <group position={[x, 0.4, 0]}>
      <mesh castShadow>
        <torusGeometry args={[0.28, 0.12, 16, 40]} />
        <meshStandardMaterial color="#1d2f3b" roughness={0.85} />
      </mesh>
      <Tabung a={0.2} t={0.16} r={[Math.PI / 2, 0, 0]} w="#dfe6ea" logam={0.4} kasar={0.3} />
      <Tabung a={0.06} t={0.24} r={[Math.PI / 2, 0, 0]} w={W.tinta} />
    </group>
  );
}

/** Skuter pengantar dengan kotak barang di belakang. */
export function Skuter() {
  const badan = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.35, 0.62);
    s.quadraticCurveTo(-1.45, 1.05, -1.0, 1.16);
    s.lineTo(-0.2, 1.12);
    s.quadraticCurveTo(-0.12, 0.7, 0.05, 0.52);
    s.lineTo(0.62, 0.5);
    s.lineTo(0.62, 0.36);
    s.lineTo(-0.5, 0.36);
    s.quadraticCurveTo(-0.62, 0.78, -0.92, 0.78);
    s.quadraticCurveTo(-1.2, 0.78, -1.35, 0.62);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 18 });
    g.translate(0, 0, -0.2);
    return g;
  }, []);
  const tameng = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.55, 0.38);
    s.lineTo(0.72, 0.38);
    s.quadraticCurveTo(0.9, 0.62, 0.8, 1.0);
    s.lineTo(0.66, 1.62);
    s.lineTo(0.54, 1.62);
    s.lineTo(0.66, 0.95);
    s.quadraticCurveTo(0.7, 0.6, 0.55, 0.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 14 });
    g.translate(0, 0, -0.25);
    return g;
  }, []);
  return (
    <group>
      <Roda x={-0.92} />
      <Roda x={1.05} />
      {[badan, tameng].map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial color={W.pos} roughness={0.35} />
        </mesh>
      ))}
      <Kotak u={[0.95, 0.15, 0.44]} p={[-0.62, 1.24, 0]} w={W.tinta} bulat={0.07} kasar={0.8} />
      <Kotak u={[0.62, 0.62, 0.66]} p={[-1.32, 1.62, 0]} w={W.biru} bulat={0.06} />
      <Kotak u={[0.64, 0.1, 0.68]} p={[-1.32, 1.86, 0]} w={W.putih} bulat={0.03} />
      <Batang a={[1.05, 0.42, 0.14]} b={[0.66, 1.72, 0.05]} tebal={0.04} w="#b9c6cd" />
      <Batang a={[1.05, 0.42, -0.14]} b={[0.66, 1.72, -0.05]} tebal={0.04} w="#b9c6cd" />
      <Kotak u={[0.52, 0.09, 0.22]} p={[1.08, 0.84, 0]} r={[0, 0, -0.2]} w={W.pos} bulat={0.04} />
      <Kotak u={[0.22, 0.24, 0.34]} p={[0.62, 1.74, 0]} w={W.pos} bulat={0.07} />
      <mesh position={[0.75, 1.72, 0]} scale={[0.5, 1, 1]}>
        <sphereGeometry args={[0.11, 24, 16]} />
        <meshStandardMaterial color="#fff3c9" emissive="#ffdf9a" emissiveIntensity={0.6} />
      </mesh>
      <Batang a={[0.52, 1.88, -0.42]} b={[0.52, 1.88, 0.42]} tebal={0.045} w={W.tinta} />
    </group>
  );
}

/** Barbel dan balon jawaban. */
export function Barbel() {
  return (
    <group>
      <group position={[0, 0.5, 0.15]} rotation={[0, 0.35, 0]}>
        <Tabung a={0.09} t={1.9} r={[0, 0, Math.PI / 2]} w="#b9c6cd" logam={0.6} kasar={0.3} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Tabung a={0.5} t={0.26} p={[s * 0.68, 0, 0]} r={[0, 0, Math.PI / 2]} w={W.tinta} sisi={6} />
            <Tabung a={0.36} t={0.2} p={[s * 0.92, 0, 0]} r={[0, 0, Math.PI / 2]} w={W.pos} sisi={6} />
          </group>
        ))}
      </group>
      <group position={[0.12, 1.72, -0.25]}>
        <Kotak u={[1.7, 0.86, 0.26]} w={W.putih} bulat={0.13} />
        <mesh position={[-0.42, -0.5, 0]} rotation={[0, 0, 0.5]} castShadow>
          <coneGeometry args={[0.16, 0.4, 3]} />
          <meshStandardMaterial color={W.putih} />
        </mesh>
        {[-0.42, 0, 0.42].map((x) => (
          <mesh key={x} position={[x, 0, 0.13]} scale={[1, 1, 0.5]}>
            <sphereGeometry args={[0.13, 24, 16]} />
            <meshStandardMaterial color={W.biru} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Cuaca() {
  const awan: [number, number, number, number][] = [[-0.62, 1.42, 0.2, 0.36], [-0.2, 1.62, 0.2, 0.5], [0.34, 1.52, 0.2, 0.42], [0.72, 1.36, 0.2, 0.3], [0.05, 1.32, 0.3, 0.36]];
  return (
    <group>
      <Tabung a={0.55} b={0.62} t={0.14} p={[0, 0.07, 0]} w={W.tinta} />
      <Batang a={[0, 0.1, 0]} b={[0, 1.3, 0]} tebal={0.045} w={W.tinta} />
      <mesh position={[0.5, 1.98, -0.2]} castShadow>
        <sphereGeometry args={[0.46, 36, 24]} />
        <meshStandardMaterial color={W.kuning} roughness={0.5} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const t = -0.6 + i * 0.52;
        return <Batang key={i} a={[0.5 + Math.cos(t) * 0.58, 1.98 + Math.sin(t) * 0.58, -0.2]} b={[0.5 + Math.cos(t) * 0.74, 1.98 + Math.sin(t) * 0.74, -0.2]} tebal={0.04} w={W.kuning} />;
      })}
      {awan.map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
          <sphereGeometry args={[s, 32, 22]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
      ))}
      {[[-0.6, 0.84], [-0.2, 0.68], [0.28, 0.82], [0.62, 0.66]].map(([x, y], i) => (
        <Batang key={i} a={[x, y, 0.24]} b={[x + 0.06, y + 0.17, 0.24]} tebal={0.045} w={W.biru} />
      ))}
    </group>
  );
}

export function Absensi() {
  const layar = useLukisan(420, 640, (c) => {
    c.fillStyle = W.langit;
    c.fillRect(0, 0, 420, 640);
    c.fillStyle = W.biru;
    c.beginPath();
    c.ellipse(210, 660, 175, 170, 0, 0, 7);
    c.fill();
    c.fillStyle = "#c98f6a";
    c.fillRect(170, 400, 80, 110);
    c.beginPath();
    c.ellipse(210, 310, 100, 126, 0, 0, 7);
    c.fill();
    c.fillStyle = "#20140f";
    c.beginPath();
    c.ellipse(210, 232, 112, 76, 0, Math.PI, 0);
    c.fill();
    c.beginPath();
    c.arc(172, 306, 10, 0, 7);
    c.arc(248, 306, 10, 0, 7);
    c.fill();
    c.strokeStyle = "#20140f";
    c.lineWidth = 7;
    c.lineCap = "round";
    c.beginPath();
    c.arc(210, 350, 34, 0.35, 2.8);
    c.stroke();
    c.strokeStyle = W.pos;
    c.lineWidth = 13;
    for (const [x, y, a, b] of [[70, 140, 1, 1], [350, 140, -1, 1], [70, 470, 1, -1], [350, 470, -1, -1]]) {
      c.beginPath();
      c.moveTo(x + a * 62, y);
      c.lineTo(x, y);
      c.lineTo(x, y + b * 62);
      c.stroke();
    }
  });
  return (
    <group>
      <Tabung a={0.6} b={0.66} t={0.12} p={[0, 0.06, -0.1]} w={W.tinta} />
      <Batang a={[0, 0.1, -0.2]} b={[0, 0.9, -0.14]} tebal={0.07} w={W.tinta} />
      <group position={[0, 1.36, 0]} rotation={[-0.12, 0, 0]}>
        <Kotak u={[1.36, 2.02, 0.13]} w={W.tinta} bulat={0.06} kasar={0.4} />
        <mesh position={[0, 0, 0.068]}>
          <planeGeometry args={[1.22, 1.86]} />
          <meshBasicMaterial map={layar} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export function Monitor() {
  const t = useTexture(asset("/images/proyek/portfolio.webp"), (x) => {
    x.colorSpace = THREE.SRGBColorSpace;
  });
  return (
    <group>
      <Kotak u={[0.9, 0.08, 0.6]} p={[0, 0.04, -0.1]} w="#dfe6ea" logam={0.35} kasar={0.35} />
      <Batang a={[0, 0.05, -0.2]} b={[0, 0.8, -0.12]} tebal={0.07} w="#dfe6ea" />
      <Kotak u={[2.4, 1.6, 0.12]} p={[0, 1.42, 0]} w="#dfe6ea" bulat={0.05} logam={0.35} kasar={0.35} />
      <mesh position={[0, 1.46, 0.063]}>
        <planeGeometry args={[2.24, 1.4]} />
        <meshBasicMaterial map={t} toneMapped={false} />
      </mesh>
    </group>
  );
}

const OREN = "#ee9a4a";
const KRIM = "#fbe6c8";

/** Kucing oren yang tidur di atas bantal. Melompat kecil saat dipencet. */
export function Kucing({ diam }: { diam: boolean }) {
  const badan = useRef<THREE.Group>(null);
  const ekor = useRef<THREE.Group>(null);
  const lompat = useRef(1);
  useFrame(({ clock }, dt) => {
    if (diam || !badan.current || !ekor.current) return;
    const t = clock.elapsedTime;
    lompat.current = Math.min(1, lompat.current + dt * 1.7);
    const l = Math.sin(lompat.current * Math.PI);
    badan.current.scale.set(1 + Math.sin(t * 1.7) * 0.008, 1 + Math.sin(t * 1.7) * 0.022 + l * 0.08, 1);
    badan.current.position.y = 0.42 + l * 0.55;
    ekor.current.rotation.y = Math.sin(t * (l > 0.02 ? 9 : 0.8)) * 0.1;
  });
  const garis = (x: number, y: number, z: number, r: V3, s: number) => (
    <mesh key={x} position={[x, y, z]} rotation={r}>
      <torusGeometry args={[s, 0.028, 8, 28, Math.PI * 0.72]} />
      <meshStandardMaterial color="#c86e24" roughness={0.9} />
    </mesh>
  );
  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 8) lompat.current = 0;
      }}
    >
      <mesh userData={{ id: "statis" }} position={[0, 0.2, 0]} scale={[1, 0.24, 1]} castShadow receiveShadow>
        <sphereGeometry args={[1.12, 48, 28]} />
        <meshStandardMaterial color={W.bantal} roughness={0.95} />
      </mesh>
      <group ref={badan} position={[0, 0.42, 0]}>
        <mesh position={[0, 0.34, 0]} scale={[0.82, 0.44, 0.56]} castShadow receiveShadow>
          <sphereGeometry args={[1, 44, 30]} />
          <meshStandardMaterial color={OREN} roughness={0.92} />
        </mesh>
        {[-0.1, 0.16, 0.42].map((x) => garis(x, 0.34 - Math.abs(x) * 0.08, 0, [0, Math.PI / 2, 0.44], 0.47 - Math.abs(x) * 0.1))}
        <group position={[-0.68, 0.46, 0.26]} rotation={[0, -0.35, 0.05]}>
          <mesh scale={[1.08, 0.92, 0.95]} castShadow>
            <sphereGeometry args={[0.34, 36, 26]} />
            <meshStandardMaterial color={OREN} roughness={0.92} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.2, 0.29, 0]} rotation={[0, 0, -s * 0.28]} castShadow>
                <coneGeometry args={[0.12, 0.24, 20]} />
                <meshStandardMaterial color={OREN} roughness={0.92} />
              </mesh>
              <mesh position={[s * 0.13, 0.03, 0.305]} rotation={[0, s * 0.35, Math.PI]}>
                <torusGeometry args={[0.055, 0.013, 8, 20, Math.PI]} />
                <meshStandardMaterial color="#4a2a17" />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.09, 0.27]} scale={[1.15, 0.75, 0.6]}>
            <sphereGeometry args={[0.14, 24, 18]} />
            <meshStandardMaterial color={KRIM} roughness={0.95} />
          </mesh>
          <mesh position={[0, -0.03, 0.35]} scale={[1, 0.7, 0.6]}>
            <sphereGeometry args={[0.036, 14, 10]} />
            <meshStandardMaterial color="#d9705f" />
          </mesh>
        </group>
        {[-0.42, -0.2].map((x) => (
          <mesh key={x} position={[x, 0.09, 0.5]} scale={[1, 0.65, 1.3]} castShadow>
            <sphereGeometry args={[0.12, 20, 14]} />
            <meshStandardMaterial color={KRIM} roughness={0.95} />
          </mesh>
        ))}
        <group ref={ekor}>
          <mesh position={[0.28, 0.1, 0.12]} rotation={[-Math.PI / 2, 0, -1.0]} castShadow>
            <torusGeometry args={[0.6, 0.085, 14, 40, Math.PI * 0.85]} />
            <meshStandardMaterial color={OREN} roughness={0.92} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
