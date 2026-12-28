"use client";

import { useMemo } from "react";
import * as THREE from "three";
import hujan from "@/data/hujan.json";
import { rugi } from "@/lib/lanskap";
import { Kotak, useLukisan, W } from "./dasar";

const BULAN = "JFMAMJJASOND".split("");

/** Alas diagram hujan: papan putih berlabel bulan dan tahun. */
export function AlasHujan() {
  const alas = useLukisan(1300, 720, (c) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 1300, 720);
    c.fillStyle = W.tinta;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "700 40px 'Plus Jakarta Sans Variable', sans-serif";
    BULAN.forEach((b, i) => c.fillText(b, 90 + i * 93.6, 660));
    c.font = "700 32px 'Plus Jakarta Sans Variable', sans-serif";
    hujan.tahun.forEach((t, i) => c.fillText(String(t), 1228, 96 + i * 108));
  });
  return (
    <group>
      <Kotak u={[4.36, 0.14, 2.46]} p={[0, -0.07, 0]} w={W.putih} bulat={0.05} />
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.3, 2.38]} />
        <meshStandardMaterial map={alas} roughness={0.8} />
      </mesh>
    </group>
  );
}

const L = 2.2;
const T = 0.6;
const titik = (x: number, y: number) => new THREE.Vector3((x * L) / 2, rugi(x, y) * T - 0.02, (y * L) / 2);

/** Permukaan kesalahan. Bola yang menuruninya ada di components/meja/sains.tsx. */
export function Lanskap() {
  const { muka, sisi } = useMemo(() => {
    const n = 90;
    const muka = new THREE.PlaneGeometry(L, L, n, n).rotateX(-Math.PI / 2);
    const p = muka.attributes.position;
    const w: number[] = [];
    // Satu warna dari tua (kesalahan kecil) ke muda (kesalahan besar).
    const [c1, c2, c3] = W.lanskap.map((h) => new THREE.Color(h));
    for (let i = 0; i < p.count; i++) {
      const r = rugi((p.getX(i) / L) * 2, (p.getZ(i) / L) * 2);
      p.setY(i, r * T - 0.02);
      const t = Math.min(1, (r - 0.09) / 0.95);
      w.push(...(t < 0.45 ? c1.clone().lerp(c2, t / 0.45) : c2.clone().lerp(c3, (t - 0.45) / 0.55)).toArray());
    }
    muka.setAttribute("color", new THREE.Float32BufferAttribute(w, 3));
    muka.computeVertexNormals();
    // Dinding samping supaya permukaan terlihat sebagai balok padat.
    const q: number[] = [];
    const tepi = (f: (u: number) => [number, number]) => {
      for (let i = 0; i < n; i++) {
        const [A, B] = [titik(...f((i / n) * 2 - 1)), titik(...f(((i + 1) / n) * 2 - 1))];
        q.push(A.x, 0, A.z, B.x, 0, B.z, B.x, B.y, B.z, A.x, 0, A.z, B.x, B.y, B.z, A.x, A.y, A.z);
      }
    };
    tepi((u) => [u, 1]);
    tepi((u) => [1, -u]);
    tepi((u) => [-u, -1]);
    tepi((u) => [-1, u]);
    const sisi = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(q, 3));
    sisi.computeVertexNormals();
    return { muka, sisi };
  }, []);

  return (
    <group>
      <Kotak u={[L + 0.24, 0.1, L + 0.24]} p={[0, 0.05, 0]} w={W.putih} bulat={0.04} />
      <group position={[0, 0.1, 0]}>
        <mesh geometry={muka} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.5} />
        </mesh>
        <mesh geometry={sisi} castShadow>
          <meshStandardMaterial color={W.lanskap[3]} roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
