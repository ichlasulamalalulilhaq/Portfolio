"use client";

import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

export const W = {
  langit: "#c6e6ef",
  tinta: "#12344d",
  pos: "#e4571b",
  daun: "#3f9160",
  kayu: "#e6bd8c",
  kuning: "#f6bd4b",
  tomat: "#e0402c",
  putih: "#fbfcfc",
  biru: "#3a86a8",
};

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
