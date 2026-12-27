"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Bingkai, BukuKoin, Cangkir, Kamera, KotakPos, Lampu, Laptop, MejaKayu, Tomat } from "./benda";
import type { V3 } from "./dasar";

interface Bidik {
  /** Titik yang dilihat, arah datangnya kamera, dan luas bidang yang harus muat. */
  lihat: V3;
  arah: V3;
  luas: [number, number];
}

export const BIDIK: Record<string, Bidik> = {
  "/": { lihat: [0, -0.15, 0], arah: [-0.3, 0.5, 1], luas: [9.8, 6.7] },
  "/projects": { lihat: [0.05, 0.85, -0.35], arah: [0.28, 0.3, 1], luas: [4.0, 2.8] },
  "/about": { lihat: [-2.95, 0.92, -0.9], arah: [0.62, 0.42, 1], luas: [3.3, 2.75] },
  "/gallery": { lihat: [-2.62, 0.3, 1.15], arah: [-0.25, 0.75, 1], luas: [3.5, 2.3] },
  "/contact": { lihat: [3.2, 1.05, -0.1], arah: [-0.3, 0.3, 1], luas: [3.5, 2.9] },
};

const kunci = (jalur: string) => {
  const j = jalur.replace(/\/$/, "") || "/";
  return j in BIDIK ? j : "/";
};

/** Kamera terbang ke benda yang sesuai dengan halaman yang sedang dibuka. */
function Juru({ jalur, diam }: { jalur: string; diam: boolean }) {
  const { camera, size, invalidate } = useThree();
  const kursor = useRef({ x: 0, y: 0 });
  const kini = useRef<{ lihat: THREE.Vector3; dari: THREE.Vector3; ox: number; oy: number } | null>(null);

  useEffect(() => {
    const g = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      kursor.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", g, { passive: true });
    return () => window.removeEventListener("pointermove", g);
  }, []);
  useEffect(() => invalidate(), [jalur, size, invalidate]);

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const depan = kunci(jalur) === "/";
    const b = BIDIK[kunci(jalur)];
    const lebar = size.width >= 900;
    const rasio = size.width / size.height;
    // Bagian layar yang boleh diisi benda, dan pusatnya (0..1).
    const [fw, fh, cx, cy] = lebar ? (depan ? [0.6, 0.86, 0.69, 0.54] : [0.46, 0.46, 0.74, 0.345]) : depan ? [1.02, 0.5, 0.5, 0.71] : [0.86, 0.27, 0.5, 0.415];
    const jarak = Math.max(b.luas[0] / fw / rasio, b.luas[1] / fh) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
    const lihat = new THREE.Vector3(...b.lihat);
    const arah = new THREE.Vector3(...b.arah);
    if (!diam) {
      const k = depan ? 0.16 : 0.09;
      arah.x += kursor.current.x * k;
      arah.y -= kursor.current.y * k * 0.5;
    }
    const dari = lihat.clone().add(arah.normalize().multiplyScalar(jarak));
    const s = kini.current;
    if (!s || diam) kini.current = { lihat, dari, ox: cx, oy: cy };
    else {
      const a = 1 - Math.exp(-Math.min(dt, 0.05) * 3.4);
      s.lihat.lerp(lihat, a);
      s.dari.lerp(dari, a);
      s.ox += (cx - s.ox) * a;
      s.oy += (cy - s.oy) * a;
    }
    const q = kini.current!;
    cam.position.copy(q.dari);
    cam.lookAt(q.lihat);
    cam.setViewOffset(size.width, size.height, (0.5 - q.ox) * size.width, (0.5 - q.oy) * size.height, size.width, size.height);
  });
  return null;
}

interface PropsPintu {
  ke: string;
  nama: string;
  label: V3;
  p: V3;
  r?: number;
  tetap?: boolean;
  jalur: string;
  pergi: (ke: string) => void;
  children: React.ReactNode;
}

/** Benda yang bisa dipencet untuk membuka halaman. */
function Pintu({ ke, nama, label, p, r = 0, tetap = false, jalur, pergi, children }: PropsPintu) {
  const [sorot, setSorot] = useState(false);
  const isi = useRef<THREE.Group>(null);
  const depan = kunci(jalur) === "/";
  const sini = !depan && ke === kunci(jalur);

  useEffect(() => {
    document.body.style.cursor = sorot && !sini ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [sorot, sini]);

  useFrame((_, dt) => {
    if (!isi.current) return;
    const a = 1 - Math.exp(-Math.min(dt, 0.05) * 12);
    isi.current.position.y += ((sorot && !sini ? 0.14 : 0) - isi.current.position.y) * a;
  });

  return (
    <group position={p} rotation={[0, r, 0]}>
      <group
        ref={isi}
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
        {children}
      </group>
      {depan && (tetap || sorot) && (
        <Html position={label} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <span className={`label-benda ${sorot ? "label-sorot" : ""}`}>{nama}</span>
        </Html>
      )}
    </group>
  );
}

export function Cahaya() {
  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight
        position={[-6, 9, 5]}
        intensity={3}
        color="#fff4e4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={5}
      >
        <orthographicCamera attach="shadow-camera" args={[-7, 7, 6, -7, 1, 26]} />
      </directionalLight>
      <Environment resolution={128} frames={1} environmentIntensity={0.62}>
        <color attach="background" args={["#bcd9e2"]} />
        <Lightformer form="rect" intensity={2.4} position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 8, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-8, 3, 4]} rotation={[0, Math.PI / 2, 0]} scale={[8, 6, 1]} />
        <Lightformer form="rect" intensity={1} position={[8, 3, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 5, 1]} color="#ffe2c4" />
        <Lightformer form="rect" intensity={0.7} position={[0, 2, 10]} rotation={[0, Math.PI, 0]} scale={[12, 5, 1]} />
      </Environment>
    </>
  );
}

export function IsiMeja({ jalur, pergi }: { jalur: string; pergi: (ke: string) => void }) {
  const d = { jalur, pergi };
  return (
    <group>
      <MejaKayu />
      <Pintu {...d} ke="/projects" nama="Proyek" label={[0, 2.25, -1.3]} p={[0.05, 0, -0.2]} r={0.1} tetap>
        <Laptop />
      </Pintu>
      <Pintu {...d} ke="/about" nama="Tentang" label={[0, 2.5, -0.3]} p={[-3.0, 0, -0.95]} r={0.3} tetap>
        <Bingkai />
      </Pintu>
      <Pintu {...d} ke="/gallery" nama="Galeri" label={[0.1, 1.35, -0.4]} p={[-2.65, 0, 1.15]} r={0.12} tetap>
        <Kamera />
      </Pintu>
      <Pintu {...d} ke="/contact" nama="Kontak" label={[0, 2.62, 0]} p={[3.2, 0, -0.1]} r={-0.28} tetap>
        <KotakPos />
      </Pintu>
      <Pintu {...d} ke="/projects#tomat" nama="Deteksi penyakit tomat" label={[0, 2.5, 0]} p={[1.95, 0, -1.45]}>
        <Tomat />
      </Pintu>
      <Pintu {...d} ke="/projects#spk" nama="SPK kredit mikro" label={[0, 1.2, 0]} p={[2.35, 0, 1.5]} r={-0.2}>
        <BukuKoin />
      </Pintu>
      <group position={[-1.62, 0, -1.8]} rotation={[0, 0.1, 0]}>
        <Lampu />
      </group>
      <group position={[0.3, 0, 1.75]}>
        <Cangkir />
      </group>
      <mesh position={[0, -3.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial color="#12344d" opacity={0.17} />
      </mesh>
    </group>
  );
}

function Siap({ lapor }: { lapor: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) lapor();
  });
  return null;
}

export default function Dunia({ jalur, pergi, aktif, diam }: { jalur: string; pergi: (ke: string) => void; aktif: boolean; diam: boolean }) {
  const [siap, setSiap] = useState(false);
  const gl = useMemo(() => ({ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.02 }), []);
  return (
    <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: siap ? 1 : 0 }}>
      <Canvas shadows="percentage" camera={{ fov: 26, near: 1, far: 90 }} dpr={[1, 1.75]} gl={gl} frameloop={aktif ? "always" : "never"} style={{ touchAction: "pan-y" }}>
        <Suspense fallback={null}>
          <Cahaya />
          <IsiMeja jalur={jalur} pergi={pergi} />
          <Siap lapor={() => setSiap(true)} />
        </Suspense>
        <Juru jalur={jalur} diam={diam} />
      </Canvas>
    </div>
  );
}
