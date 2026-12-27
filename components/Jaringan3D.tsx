"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import data from "@/data/jaringan.json";

/** Warna tiap kelompok subbidang, sama dengan banner profil GitHub. */
export const WARNA = ["#8b7dff", "#3fd0c0", "#ffb454"];

type Simpul = [string, string, number, number, number, number, number];
const simpul = data.simpul as Simpul[];
const garis = data.garis as [number, number][];
const JUMLAH_DENYUT = 90;

const vertexCahaya = /* glsl */ `
  attribute float ukuran;
  attribute vec3 warna;
  varying vec3 vWarna;
  uniform float skala;
  void main() {
    vWarna = warna;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = ukuran * skala / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const fragmentCahaya = /* glsl */ `
  varying vec3 vWarna;
  uniform float kuat;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - d), 2.6) * kuat;
    gl_FragColor = vec4(vWarna, a);
  }
`;

interface Props {
  /** Aktifkan label saat simpul disentuh atau ditunjuk. */
  interaktif?: boolean;
  /** Matikan gerakan untuk pengguna yang memilih "reduce motion". */
  diam?: boolean;
  redup?: number;
  /** Pengali ukuran bola. */
  besar?: number;
}

export default function Jaringan3D({ interaktif = false, diam = false, redup = 1, besar = 1 }: Props) {
  const bola = useRef<THREE.InstancedMesh>(null);
  const denyut = useRef<THREE.Points>(null);
  const cahayaRef = useRef<THREE.Points>(null);
  const [aktif, setAktif] = useState<number | null>(null);

  const geo = useMemo(() => {
    const c = WARNA.map((w) => new THREE.Color(w));

    const cahaya = new THREE.BufferGeometry();
    cahaya.setAttribute("position", new THREE.Float32BufferAttribute(simpul.flatMap((s) => [s[4], s[5], s[6]]), 3));
    cahaya.setAttribute("ukuran", new THREE.Float32BufferAttribute(simpul.map((s) => s[3] * 7.5), 1));
    cahaya.setAttribute("warna", new THREE.Float32BufferAttribute(simpul.flatMap((s) => c[s[2]].toArray()), 3));

    const hubung = new THREE.BufferGeometry();
    hubung.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(garis.flatMap((g) => g.flatMap((i) => simpul[i].slice(4) as number[])), 3),
    );
    hubung.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(garis.flatMap((g) => g.flatMap((i) => c[simpul[i][2]].toArray())), 3),
    );

    const titik = new THREE.BufferGeometry();
    titik.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(JUMLAH_DENYUT * 3), 3));
    titik.setAttribute("ukuran", new THREE.Float32BufferAttribute(new Float32Array(JUMLAH_DENYUT).fill(0.42), 1));
    titik.setAttribute("warna", new THREE.Float32BufferAttribute(new Float32Array(JUMLAH_DENYUT * 3).fill(1), 3));
    return { cahaya, hubung, titik };
  }, []);

  const sorot = useMemo(() => {
    if (aktif === null) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        garis.filter((e) => e.includes(aktif)).flatMap((e) => e.flatMap((i) => simpul[i].slice(4) as number[])),
        3,
      ),
    );
    return g;
  }, [aktif]);

  const seragam = useMemo(
    () => ({
      cahaya: { skala: { value: 700 }, kuat: { value: 0.2 * redup } },
      denyut: { skala: { value: 700 }, kuat: { value: 0.75 * redup } },
    }),
    [redup],
  );

  useEffect(() => {
    const m = bola.current;
    if (!m) return;
    const o = new THREE.Object3D();
    simpul.forEach((s, i) => {
      o.position.set(s[4], s[5], s[6]);
      o.scale.setScalar(s[3] * besar);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new THREE.Color(WARNA[s[2]]));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [besar]);

  useFrame(({ clock, size }) => {
    // Ukuran cahaya mengikuti tinggi kanvas agar sama di semua layar.
    const skala = size.height * 1.1 * Math.min(window.devicePixelRatio, 1.75);
    for (const p of [denyut.current?.material, cahayaRef.current?.material]) {
      if (p) (p as THREE.ShaderMaterial).uniforms.skala.value = skala;
    }
    if (diam || !denyut.current) return;
    const pos = denyut.current.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime;
    for (let k = 0; k < JUMLAH_DENYUT; k++) {
      const laju = t * 0.22 + k * 0.618;
      const [a, b] = garis[(k * 37 + Math.floor(laju) * 101) % garis.length];
      const f = laju % 1;
      const A = simpul[a];
      const B = simpul[b];
      pos.setXYZ(k, A[4] + (B[4] - A[4]) * f, A[5] + (B[5] - A[5]) * f, A[6] + (B[6] - A[6]) * f);
    }
    pos.needsUpdate = true;
  });

  const pilih = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) setAktif(e.instanceId);
  };
  const s = aktif === null ? null : simpul[aktif];

  return (
    <group>
      <ambientLight intensity={0.9} />
      <directionalLight position={[6, 8, 10]} intensity={2.4} />

      <lineSegments geometry={geo.hubung} raycast={() => null}>
        <lineBasicMaterial vertexColors transparent opacity={(s ? 0.07 : 0.17) * redup} depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
      {sorot && (
        <lineSegments geometry={sorot} raycast={() => null}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.75} depthWrite={false} />
        </lineSegments>
      )}

      <points ref={cahayaRef} geometry={geo.cahaya} raycast={() => null}>
        <shaderMaterial args={[{ uniforms: seragam.cahaya, vertexShader: vertexCahaya, fragmentShader: fragmentCahaya }]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      {!diam && (
        <points ref={denyut} geometry={geo.titik} frustumCulled={false} raycast={() => null}>
          <shaderMaterial args={[{ uniforms: seragam.denyut, vertexShader: vertexCahaya, fragmentShader: fragmentCahaya }]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
      )}

      <instancedMesh
        ref={bola}
        args={[undefined, undefined, simpul.length]}
        onPointerMove={interaktif ? pilih : undefined}
        onPointerDown={interaktif ? pilih : undefined}
        onPointerOut={interaktif ? () => setAktif(null) : undefined}
      >
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial roughness={0.35} metalness={0.1} transparent={redup < 1} opacity={redup} />
      </instancedMesh>

      {s && (
        <Html position={[s[4], s[5] + s[3] + 0.12, s[6]]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className="-translate-y-1/2 w-max max-w-[220px] rounded-lg bg-[#0c0f1a]/95 border border-white/20 px-3 py-2 text-left">
            <div className="text-sm font-semibold text-white leading-snug">{s[0]}</div>
            <div className="text-xs leading-snug" style={{ color: WARNA[s[2]] }}>{s[1]}</div>
          </div>
        </Html>
      )}
    </group>
  );
}
