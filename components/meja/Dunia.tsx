"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Bingkai, Buku, BukuKoin, Cangkir, Kamera, KotakPos, Lampu, Laptop, MejaKayu, Tomat } from "./benda";
import { W, type V3 } from "./dasar";
import { Absensi, Barbel, Cuaca, Kucing, Monitor, Neraca, Paper, Skuter, TomatTerdeteksi } from "./rak";
import { Jam, LANTAI, letakRak, PapanFoto, PapanNama, Rak, Ruang } from "./ruang";

interface Bidik {
  /** Titik yang dilihat, arah datangnya kamera, dan luas bidang yang harus muat. */
  lihat: V3;
  arah: V3;
  luas: [number, number];
}

/** Perhentian kamera. Halaman depan melewatinya berurutan saat digulir. */
export const HENTI: Bidik[] = [
  { lihat: [2.35, 1.0, -1.6], arah: [-0.05, 0.12, 1], luas: [19.6, 10.4] },
  { lihat: [0.05, 0.92, -0.45], arah: [0.16, 0.2, 1], luas: [4.3, 3.0] },
  { lihat: [8.6, 0.42, -1.7], arah: [-0.26, 0.1, 1], luas: [6.4, 6.4] },
  { lihat: [-2.95, 1.1, -0.9], arah: [0.62, 0.24, 1], luas: [3.6, 3.0] },
  { lihat: [-9.4, 1.55, 3.4], arah: [1, 0.05, -0.16], luas: [8.2, 5.6] },
  { lihat: [3.2, 1.2, -0.1], arah: [-0.42, 0.26, 1], luas: [4.0, 3.3] },
];
// Di layar tegak, pembuka cukup memuat papan nama dan meja.
const PEMBUKA_TEGAK: Bidik = { lihat: [0, 1.35, -1.6], arah: [-0.05, 0.13, 1], luas: [9.6, 9.6] };

// Kamera digeser ke depan supaya meja tidak menutupi papan foto.
const PAPAN_TEGAK: Bidik = { lihat: [-9.4, 1.55, 3.4], arah: [1, 0.08, 0.38], luas: [7.9, 5.6] };

const HALAMAN: Record<string, number> = { "/": 0, "/projects": 2, "/about": 3, "/gallery": 4, "/contact": 5 };
const kunci = (jalur: string) => {
  const j = jalur.replace(/\/$/, "") || "/";
  return j in HALAMAN ? j : "/";
};

interface Pandang {
  lihat: THREE.Vector3;
  dari: THREE.Vector3;
  ox: number;
  oy: number;
}

/** Posisi kamera untuk satu perhentian, disesuaikan dengan bentuk layar. */
export function pandang(n: number, l: number, t: number, dalam: boolean, fov: number): Pandang {
  const lebar = l >= 900;
  const b = lebar && !(dalam && n === 4) ? HENTI[n] : n === 0 ? PEMBUKA_TEGAK : n === 4 ? PAPAN_TEGAK : HENTI[n];
  // Bagian layar yang boleh diisi benda, dan pusatnya (0..1).
  let r = lebar ? [0.56, 0.86, 0.68, 0.5] : [0.96, 0.5, 0.5, 0.32];
  if (n === 0) r = lebar ? [1, 0.88, 0.5, 0.43] : [1, 0.66, 0.5, 0.36];
  if (dalam) r = lebar ? [0.8, 0.5, 0.5, 0.3] : [0.96, 0.44, 0.5, 0.29];
  const [fw, fh, ox, oy] = r;
  const jarak = Math.max(b.luas[0] / fw / (l / t), b.luas[1] / fh) / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));
  const lihat = new THREE.Vector3(...b.lihat);
  return { lihat, dari: lihat.clone().add(new THREE.Vector3(...b.arah).normalize().multiplyScalar(jarak)), ox, oy };
}

/** Kamera berjalan mengikuti guliran di halaman depan, dan terbang ke benda di halaman lain. */
function Juru({ jalur, diam }: { jalur: string; diam: boolean }) {
  const { camera, size } = useThree();
  const kursor = useRef({ x: 0, y: 0 });
  const kini = useRef<Pandang | null>(null);

  useEffect(() => {
    const g = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      kursor.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", g, { passive: true });
    return () => window.removeEventListener("pointermove", g);
  }, []);

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const n = HALAMAN[kunci(jalur)];
    let tuju: Pandang;
    if (n === 0) {
      const s = Math.min(HENTI.length - 1, Math.max(0, window.scrollY / window.innerHeight));
      const a = Math.floor(s);
      const f = s - a;
      // Kamera menetap di tiap perhentian, lalu berpindah di antaranya.
      const e = diam ? Math.round(f) : THREE.MathUtils.smootherstep(f, 0.12, 0.88);
      tuju = pandang(a, size.width, size.height, false, cam.fov);
      if (e > 0) {
        const b = pandang(Math.min(a + 1, HENTI.length - 1), size.width, size.height, false, cam.fov);
        tuju.lihat.lerp(b.lihat, e);
        tuju.dari.lerp(b.dari, e);
        // Sedikit mundur di tengah perjalanan supaya ruangan tetap terbaca.
        tuju.dari.z += Math.sin(e * Math.PI) * 2.4;
        tuju.ox += (b.ox - tuju.ox) * e;
        tuju.oy += (b.oy - tuju.oy) * e;
      }
    } else tuju = pandang(n, size.width, size.height, true, cam.fov);
    if (!diam) {
      const j = tuju.dari.distanceTo(tuju.lihat);
      tuju.dari.x += kursor.current.x * j * 0.05;
      tuju.dari.y -= kursor.current.y * j * 0.025;
    }
    const s = kini.current;
    if (!s || diam) kini.current = tuju;
    else {
      const a = 1 - Math.exp(-Math.min(dt, 0.05) * (n === 0 ? 6 : 3.4));
      s.lihat.lerp(tuju.lihat, a);
      s.dari.lerp(tuju.dari, a);
      s.ox += (tuju.ox - s.ox) * a;
      s.oy += (tuju.oy - s.oy) * a;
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
  area?: V3;
  jalur: string;
  pergi: (ke: string) => void;
  children: React.ReactNode;
}

/** Benda yang bisa dipencet untuk membuka halaman. */
function Pintu({ ke, nama, label, p, r = 0, area, jalur, pergi, children }: PropsPintu) {
  const [sorot, setSorot] = useState(false);
  const isi = useRef<THREE.Group>(null);
  const sini = ke === kunci(jalur);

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
        {area && (
          // Area sentuh yang diam, supaya benda kecil dan tipis tetap mudah dipencet.
          <mesh position={[0, area[1] / 2, 0]}>
            <boxGeometry args={area} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
        <group ref={isi}>{children}</group>
      </group>
      {sorot && !sini && (
        <Html position={label} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <span className="label-benda">{nama}</span>
        </Html>
      )}
    </group>
  );
}

export function Cahaya({ ringan = false }: { ringan?: boolean }) {
  const n = ringan ? 2048 : 4096;
  return (
    <>
      <ambientLight intensity={0.16} />
      <directionalLight position={[-7, 11, 10]} intensity={2.7} color="#fff2de" castShadow shadow-mapSize={[n, n]} shadow-bias={-0.0005} shadow-normalBias={0.035}>
        <orthographicCamera attach="shadow-camera" args={[-13, 13, 11, -11, 1, 34]} />
      </directionalLight>
      <directionalLight position={[12, 6, 9]} intensity={0.85} color="#e6f4ff" />
      <Environment resolution={128} frames={1} environmentIntensity={0.68}>
        <color attach="background" args={["#bcd9e2"]} />
        <Lightformer form="rect" intensity={2.4} position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 8, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-8, 3, 4]} rotation={[0, Math.PI / 2, 0]} scale={[8, 6, 1]} />
        <Lightformer form="rect" intensity={1} position={[8, 3, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 5, 1]} color="#ffe2c4" />
        <Lightformer form="rect" intensity={0.7} position={[0, 2, 10]} rotation={[0, Math.PI, 0]} scale={[12, 5, 1]} />
      </Environment>
    </>
  );
}

const ISI_RAK: { id: string; nama: string; skala: number; benda: React.ReactNode; turun?: number }[] = [
  { id: "paper", nama: "Paper AI lintas bidang", skala: 0.4, benda: <Paper /> },
  { id: "spk", nama: "SPK kredit mikro", skala: 0.41, benda: <Neraca /> },
  { id: "tomat", nama: "Deteksi penyakit tomat", skala: 0.62, benda: <TomatTerdeteksi /> },
  { id: "unscoot", nama: "UnScoot", skala: 0.52, benda: <Skuter /> },
  { id: "fitbot", nama: "FitBotAI", skala: 0.58, benda: <Barbel /> },
  { id: "cuaca", nama: "Prediksi cuaca Jakarta", skala: 0.52, benda: <Cuaca /> },
  { id: "absensi", nama: "Absensi wajah", skala: 0.56, benda: <Absensi /> },
  { id: "portfolio", nama: "Website portfolio", skala: 0.56, benda: <Monitor /> },
];

export function IsiRuang({ jalur, pergi, diam }: { jalur: string; pergi: (ke: string) => void; diam: boolean }) {
  const d = { jalur, pergi };
  return (
    <group>
      <Ruang />
      <PapanNama />
      <MejaKayu />
      <Pintu {...d} ke="/projects" nama="Proyek" label={[0, 2.25, -1.3]} p={[0.05, 0, -0.2]} r={0.1}>
        <Laptop />
      </Pintu>
      <Pintu {...d} ke="/about" nama="Tentang saya" label={[0, 2.5, -0.3]} p={[-3.0, 0, -0.95]} r={0.3}>
        <Bingkai />
      </Pintu>
      <Pintu {...d} ke="/gallery" nama="Galeri" label={[0.1, 1.35, -0.4]} p={[-3.35, 0, 1.45]} r={0.2}>
        <Kamera />
      </Pintu>
      <Pintu {...d} ke="/contact" nama="Kontak" label={[0, 2.62, 0]} p={[3.2, 0, -0.1]} r={-0.28}>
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

      <Pintu {...d} ke="/gallery" nama="Galeri" label={[0, 2.9, 0.2]} p={[-9.48, 1.55, 3.4]} r={Math.PI / 2}>
        <PapanFoto />
      </Pintu>

      <group position={[8.7, LANTAI, -2.1]}>
        <Rak />
        {ISI_RAK.map((b, i) => (
          <Pintu {...d} key={b.id} ke={`/projects#${b.id}`} nama={b.nama} label={[0, 1.55, 0.5]} p={letakRak(i)} area={[1.6, 1.6, 1.4]}>
            <group scale={b.skala}>{b.benda}</group>
          </Pintu>
        ))}
        <group position={letakRak(8)} scale={0.92}>
          <Buku p={[0, 0, 0]} r={0.12} w={W.biru} />
          <Buku p={[0.02, 0.19, 0]} r={-0.08} w={W.pos} kecil={0.94} />
          <Buku p={[-0.02, 0.38, 0]} r={0.05} w={W.daun} kecil={0.88} />
          <group position={[0.05, 0.57, 0]} scale={0.62}>
            <Cangkir />
          </group>
        </group>
      </group>
      <group position={[8.7, 4.35, -2.88]}>
        <Jam />
      </group>
      <group position={[5.3, LANTAI + 0.04, 1.5]} rotation={[0, 0.25, 0]} scale={1.12}>
        <Kucing diam={diam} />
      </group>
    </group>
  );
}

/** Bayangan benda diam cukup dihitung sekali-sekali, supaya ringan di HP. */
function Bayangan() {
  const n = useRef(0);
  useFrame(({ gl }) => {
    n.current++;
    gl.shadowMap.autoUpdate = false;
    if (n.current < 12 || n.current % 6 === 0) gl.shadowMap.needsUpdate = true;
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

export default function Dunia({ jalur, pergi, aktif, diam, siap, lapor }: PropsDunia) {
  const ringan = useMemo(() => window.innerWidth < 900, []);
  const gl = useMemo(() => ({ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.02 }), []);
  return (
    <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: siap ? 1 : 0 }}>
      <Canvas shadows="percentage" camera={{ fov: 32, near: 0.5, far: 80 }} dpr={[1, 1.6]} gl={gl} frameloop={aktif ? "always" : "never"} style={{ touchAction: "pan-y" }}>
        <Suspense fallback={null}>
          <Cahaya ringan={ringan} />
          <IsiRuang jalur={jalur} pergi={pergi} diam={diam} />
          <Bayangan />
          <Siap lapor={lapor} />
        </Suspense>
        <Juru jalur={jalur} diam={diam} />
      </Canvas>
    </div>
  );
}
