"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, Environment, Html, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Bingkai, Buku, Cangkir, Kamera, KotakPos, Lampu, Laptop, MejaKayu } from "./benda";
import { ADEGAN, guliran, HALAMAN, rapikan } from "@/lib/adegan";
import { bayangan, Gabung, Kotak, W, type V3 } from "./dasar";
import { Hujan, Lanskap } from "./sains";
import { Absensi, Barbel, Cuaca, Kucing, Monitor, Neraca, Paper, Skuter, TomatTerdeteksi } from "./rak";
import { Jam, LANTAI, letakRak, PapanFoto, PapanNama, Rak, Ruang } from "./ruang";

interface Bidik {
  /** Titik yang dilihat, arah datangnya kamera, dan luas bidang yang harus muat. */
  lihat: V3;
  arah: V3;
  luas: [number, number];
}

/** Perhentian kamera, urutannya sama dengan ADEGAN. Yang terakhir khusus halaman Galeri. */
export const HENTI: Bidik[] = [
  { lihat: [0.95, 1.12, -1.6], arah: [-0.03, 0.12, 1], luas: [21.6, 10.8] },
  { lihat: [-7.0, -0.55, 0.7], arah: [0.4, 0.46, 1], luas: [5.0, 3.7] },
  { lihat: [2.5, 0.28, 1.35], arah: [-0.38, 0.92, 1], luas: [2.7, 2.3] },
  { lihat: [0.05, 0.92, -0.45], arah: [0.16, 0.2, 1], luas: [4.2, 3.0] },
  { lihat: [8.6, -0.35, -1.7], arah: [-0.24, 0.1, 1], luas: [6.2, 6.0] },
  { lihat: [-2.95, 1.1, -0.9], arah: [0.5, 0.2, 1], luas: [3.6, 3.0] },
  { lihat: [3.5, 1.12, -0.9], arah: [-0.3, 0.3, 1], luas: [4.0, 3.2] },
  { lihat: [-10.2, 1.5, 6.2], arah: [1, 0.06, 0.12], luas: [7.9, 5.2] },
];
// Di layar tegak, pembuka cukup memuat papan nama dan meja.
const PEMBUKA_TEGAK: Bidik = { lihat: [0, 1.35, -1.6], arah: [-0.04, 0.12, 1], luas: [9.5, 9.6] };
const JUMLAH = ADEGAN.length;

interface Pandang {
  lihat: THREE.Vector3;
  dari: THREE.Vector3;
  ox: number;
  oy: number;
}

/** Posisi kamera untuk satu perhentian, disesuaikan dengan bentuk layar. */
export function pandang(n: number, l: number, t: number, dalam: boolean, fov: number): Pandang {
  const lebar = l >= 900;
  const b = !lebar && n === 0 ? PEMBUKA_TEGAK : HENTI[n];
  // Bagian layar yang boleh diisi benda, dan pusatnya (0..1).
  let r = lebar ? [0.54, 0.8, 0.7, 0.5] : [0.94, 0.44, 0.5, 0.29];
  if (n === 0) r = lebar ? [1, 0.92, 0.5, 0.45] : [1, 0.62, 0.5, 0.34];
  if (dalam) r = lebar ? [0.8, 0.5, 0.5, 0.3] : [0.96, 0.44, 0.5, 0.29];
  const [fw, fh, ox, oy] = r;
  const jarak = Math.max(b.luas[0] / fw / (l / t), b.luas[1] / fh) / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));
  const lihat = new THREE.Vector3(...b.lihat);
  return { lihat, dari: lihat.clone().add(new THREE.Vector3(...b.arah).normalize().multiplyScalar(jarak)), ox, oy };
}

const ATAS = new THREE.Vector3(0, 1, 0);

/** Kamera melayang menyusuri satu lintasan lengkung mengikuti guliran, dan terbang ke benda di halaman lain. */
function Juru({ jalur, diam }: { jalur: string; diam: boolean }) {
  const { camera, size } = useThree();
  const kursor = useRef({ x: 0, y: 0, kx: 0, ky: 0 });
  const kini = useRef<Pandang | null>(null);

  const lintasan = useMemo(() => {
    const p = Array.from({ length: JUMLAH }, (_, i) => pandang(i, size.width, size.height, false, 32));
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
      tuju = { lihat: lintasan.lihat.getPoint(u), dari: lintasan.dari.getPoint(u), ox: A.ox + (B.ox - A.ox) * e, oy: A.oy + (B.oy - A.oy) * e };
      // Selama teks menetap, kamera tetap mengitari benda perlahan.
      if (!diam) tuju.dari.sub(tuju.lihat).applyAxisAngle(ATAS, (guliran.diam - 0.5) * 0.2).add(tuju.lihat);
    } else tuju = pandang(HALAMAN[j].henti, size.width, size.height, true, cam.fov);

    const k = kursor.current;
    if (!diam) {
      const a = 1 - Math.exp(-d * 3);
      k.kx += (k.x - k.kx) * a;
      k.ky += (k.y - k.ky) * a;
      const jarak = tuju.dari.distanceTo(tuju.lihat);
      tuju.dari.x += k.kx * jarak * 0.035;
      tuju.dari.y -= k.ky * jarak * 0.018;
    }
    const s = kini.current;
    if (!s || diam) kini.current = tuju;
    else {
      const a = 1 - Math.exp(-d * (j === "/" ? 9 : 3));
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
  const sini = ke === rapikan(jalur);

  useEffect(() => {
    document.body.style.cursor = sorot && !sini ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [sorot, sini]);

  useFrame((_, dt) => {
    if (!isi.current) return;
    const a = 1 - Math.exp(-Math.min(dt, 0.05) * 12);
    const beda = (sorot && !sini ? 0.14 : 0) - isi.current.position.y;
    if (Math.abs(beda) < 0.0005) return;
    isi.current.position.y += beda * a;
    bayangan.sisa = 2;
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
        <group ref={isi}>
          <Gabung>{children}</Gabung>
        </group>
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
        <color attach="background" args={["#cfe0ee"]} />
        <Lightformer form="rect" intensity={2.4} position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 8, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-8, 3, 4]} rotation={[0, Math.PI / 2, 0]} scale={[8, 6, 1]} />
        <Lightformer form="rect" intensity={1} position={[8, 3, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 5, 1]} color="#ffe2c4" />
        <Lightformer form="rect" intensity={0.7} position={[0, 2, 10]} rotation={[0, Math.PI, 0]} scale={[12, 5, 1]} />
      </Environment>
    </>
  );
}

const ISI_RAK: { id: string; nama: string; skala: number; benda: React.ReactNode }[] = [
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
      <Gabung>
        <PapanNama />
        <MejaKayu />
        <group position={[-1.62, 0, -1.8]} rotation={[0, 0.1, 0]}>
          <Lampu />
        </group>
        <group position={[8.7, LANTAI, -2.1]}>
          <Rak />
          <group position={letakRak(8)} scale={0.92}>
            <Buku p={[0, 0, 0]} r={0.12} w={W.biru} />
            <Buku p={[0.02, 0.19, 0]} r={-0.08} w={W.pos} kecil={0.94} />
            <Buku p={[-0.02, 0.38, 0]} r={0.05} w={W.daun} kecil={0.88} />
            <group position={[0.05, 0.57, 0]} scale={0.62}>
              <Cangkir />
            </group>
          </group>
        </group>
        <Kotak u={[4.5, 1.5, 2.6]} p={[-7.0, LANTAI + 0.75, 0.7]} w={W.putih} bulat={0.06} />
      </Gabung>

      <group position={[-7.0, LANTAI + 1.64, 0.7]}>
        <Hujan diam={diam} />
      </group>
      <group position={[2.5, 0, 1.35]} rotation={[0, -0.16, 0]} scale={0.82}>
        <Lanskap diam={diam} />
      </group>

      <Pintu {...d} ke="/projects" nama="Proyek" label={[0, 2.25, -1.3]} p={[0.0, 0, -0.35]} r={0.08}>
        <Laptop />
      </Pintu>
      <Pintu {...d} ke="/about" nama="Tentang saya" label={[0, 2.5, -0.3]} p={[-3.0, 0, -0.95]} r={0.3}>
        <Bingkai />
      </Pintu>
      <Pintu {...d} ke="/gallery" nama="Galeri" label={[0.1, 1.35, -0.4]} p={[-3.35, 0, 1.45]} r={0.2}>
        <Kamera />
      </Pintu>
      <Pintu {...d} ke="/contact" nama="Kontak" label={[0, 2.62, 0]} p={[3.45, 0, -1.2]} r={-0.28}>
        <KotakPos />
      </Pintu>
      <Pintu {...d} ke="/gallery" nama="Galeri" label={[0, 2.9, 0.2]} p={[-10.28, 1.5, 6.2]} r={Math.PI / 2}>
        <PapanFoto />
      </Pintu>
      <group position={[8.7, LANTAI, -2.1]}>
        {ISI_RAK.map((b, i) => (
          <Pintu {...d} key={b.id} ke={`/projects#${b.id}`} nama={b.nama} label={[0, 1.55, 0.5]} p={letakRak(i)} area={[1.6, 1.6, 1.4]}>
            <group scale={b.skala}>{b.benda}</group>
          </Pintu>
        ))}
      </group>
      <group position={[8.6, 5.15, -2.88]}>
        <Jam />
      </group>
      <group position={[8.5, LANTAI + 5.36, -2.0]} rotation={[0, 0.2, 0]} scale={0.8}>
        <Kucing diam={diam} />
      </group>
    </group>
  );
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
          <AdaptiveDpr />
        </Suspense>
        <Juru jalur={jalur} diam={diam} />
      </Canvas>
    </div>
  );
}
