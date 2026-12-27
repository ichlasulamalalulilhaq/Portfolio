"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const W = {
  langit: "#abc8ff",
  tinta: "#13235b",
  pos: "#ff6b4a",
  daun: "#27a3b8",
  kayu: "#f3cba3",
  kuning: "#ffbd66",
  tomat: "#ee4433",
  putih: "#fdfdfd",
  biru: "#3557e6",
  bantal: "#7f9dfa",
  rak: ["#bcd0ff", "#ffd2c0", "#d6e2ff", "#ffe3cf"],
  hujan: ["#b2c6ff", "#3d62ea", "#162a86"],
  lanskap: ["#5a1a4f", "#ea5a5f", "#ffdcc6", "#fff1e8"],
  jendela: { langit: "#ffe9d8", surya: "#ffc08a", gunung: "#9ab4f3", bukit: "#6d8de8", atap: "#ff8465", atapTua: "#f0684a" },
};

/** Peta bayangan hanya dihitung ulang selama `sisa` frame, supaya ringan. */
export const bayangan = { sisa: 30 };

export type V3 = [number, number, number];

export function Kotak({ u, p, r, w, bulat = 0.04, kasar = 0.62, logam = 0 }: { u: V3; p?: V3; r?: V3; w: string; bulat?: number; kasar?: number; logam?: number }) {
  return (
    <RoundedBox args={u} position={p} rotation={r} radius={Math.min(bulat, Math.min(...u) / 2.01)} smoothness={4} castShadow receiveShadow>
      <meshStandardMaterial color={w} roughness={kasar} metalness={logam} />
    </RoundedBox>
  );
}

export function Tabung({ a, b = a, t, p, r, w, kasar = 0.55, logam = 0, sisi = 40 }: { a: number; b?: number; t: number; p?: V3; r?: V3; w: string; kasar?: number; logam?: number; sisi?: number }) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <cylinderGeometry args={[a, b, t, sisi]} />
      <meshStandardMaterial color={w} roughness={kasar} metalness={logam} />
    </mesh>
  );
}

/** Batang lurus dari titik a ke titik b. */
export function Batang({ a, b, tebal, w }: { a: V3; b: V3; tebal: number; w: string }) {
  const { tengah, putar, panjang } = useMemo(() => {
    const A = new THREE.Vector3(...a);
    const B = new THREE.Vector3(...b);
    const d = B.clone().sub(A);
    return {
      tengah: A.clone().add(B).multiplyScalar(0.5),
      putar: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
      panjang: d.length(),
    };
  }, [a, b]);
  return (
    <mesh position={tengah} quaternion={putar} castShadow receiveShadow>
      <capsuleGeometry args={[tebal, panjang, 6, 16]} />
      <meshStandardMaterial color={w} roughness={0.5} />
    </mesh>
  );
}

/** Membuat tekstur dari gambar kanvas 2D. */
export function useLukisan(lebar: number, tinggi: number, lukis: (c: CanvasRenderingContext2D) => void, ulang?: [number, number]) {
  return useMemo(() => {
    const k = document.createElement("canvas");
    k.width = lebar;
    k.height = tinggi;
    lukis(k.getContext("2d")!);
    const t = new THREE.CanvasTexture(k);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (ulang) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(...ulang);
    }
    return t;
    // Lukisan bersifat tetap, cukup dibuat sekali.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Menggabungkan semua mesh polos di dalamnya menjadi beberapa mesh saja, supaya kartu grafis tidak kewalahan.
 * Mesh bertekstur, transparan, atau yang bergerak sendiri dibiarkan.
 */
export function Gabung({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const akar = g.current;
    if (!akar) return;
    akar.updateWorldMatrix(true, true);
    const balik = akar.matrixWorld.clone().invert();
    const wadah = new Map<string, { m: THREE.MeshStandardMaterial; g: THREE.BufferGeometry[] }>();
    const asal: THREE.Mesh[] = [];
    akar.traverse((o) => {
      const mesh = o as THREE.Mesh;
      const m = mesh.material as THREE.MeshStandardMaterial;
      if (!mesh.isMesh || (o as THREE.InstancedMesh).isInstancedMesh || !m?.isMeshStandardMaterial) return;
      if (m.map || m.transparent || m.vertexColors || m.emissive.getHex() || (m as THREE.MeshPhysicalMaterial).clearcoat) return;
      const kunci = [m.roughness.toFixed(1), m.metalness.toFixed(1), m.side, m.flatShading].join();
      const asli = mesh.geometry;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", asli.attributes.position.clone());
      geo.setAttribute("normal", asli.attributes.normal.clone());
      const n = asli.attributes.position.count;
      geo.setIndex(asli.index ? asli.index.clone() : Array.from({ length: n }, (_, i) => i));
      if (geo.index!.array instanceof Uint16Array) geo.setIndex(Array.from(geo.index!.array));
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(balik, mesh.matrixWorld));
      const w = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) m.color.toArray(w, i * 3);
      geo.setAttribute("color", new THREE.BufferAttribute(w, 3));
      if (!wadah.has(kunci)) wadah.set(kunci, { m, g: [] });
      wadah.get(kunci)!.g.push(geo);
      asal.push(mesh);
    });
    const hasil: THREE.Mesh[] = [];
    wadah.forEach(({ m, g: daftar }) => {
      const geo = mergeGeometries(daftar);
      daftar.forEach((x) => x.dispose());
      if (!geo) return;
      const satu = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: m.roughness, metalness: m.metalness, side: m.side, flatShading: m.flatShading }));
      satu.castShadow = satu.receiveShadow = true;
      satu.raycast = () => {};
      hasil.push(satu);
    });
    asal.forEach((m) => (m.visible = false));
    if (hasil.length) akar.add(...hasil);
    bayangan.sisa = 30;
    return () => {
      asal.forEach((m) => (m.visible = true));
      hasil.forEach((m) => {
        akar.remove(m);
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
    };
  }, []);
  return <group ref={g}>{children}</group>;
}
