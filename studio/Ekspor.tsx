/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { Bingkai, Buku, Cangkir, Kamera, KotakPos, Lampu, Laptop, MejaKayu } from "./benda";
import { Kotak, W } from "./dasar";
import { AlasHujan, Lanskap } from "./sains";
import { Absensi, Barbel, Cuaca, Kucing, Monitor, Neraca, Paper, Skuter, TomatTerdeteksi } from "./rak";
import { Jam, LANTAI, letakRak, PapanFoto, PapanNama, Rak, Ruang } from "./ruang";
const G = ({ id, children, ...p }: any) => <group {...p} userData={{ id }}>{children}</group>;
const ISI: [string, number, React.ReactNode][] = [["paper", 0.38, <Paper key="1" />], ["spk", 0.36, <Neraca key="2" />], ["tomat", 0.58, <TomatTerdeteksi key="3" />], ["unscoot", 0.43, <Skuter key="4" />], ["fitbot", 0.54, <Barbel key="5" />], ["cuaca", 0.52, <Cuaca key="6" />], ["absensi", 0.54, <Absensi key="7" />], ["portfolio", 0.52, <Monitor key="8" />]];
function Isi() {
  return (<group>
    <G id="statis">
      <Ruang /><PapanNama /><MejaKayu />
      <group position={[-1.62, 0, -1.8]} rotation={[0, 0.1, 0]}><Lampu /></group>
      <group position={[8.7, LANTAI, -2.1]}><Rak />
        <group position={letakRak(8)} scale={0.86}>
          <Buku p={[0, 0, 0]} r={0.12} w={W.biru} /><Buku p={[0.02, 0.19, 0]} r={-0.08} w={W.pos} kecil={0.94} /><Buku p={[-0.02, 0.38, 0]} r={0.05} w={W.daun} kecil={0.88} />
          <group position={[0.05, 0.57, 0]} scale={0.62}><Cangkir /></group>
        </group>
      </group>
      <Kotak u={[4.5, 1.5, 2.6]} p={[-7.0, LANTAI + 0.75, 0.7]} w={W.putih} bulat={0.06} />
      <group position={[-7.0, LANTAI + 1.64, 0.7]}><AlasHujan /></group>
      <group position={[2.5, 0, 1.35]} rotation={[0, -0.16, 0]} scale={0.82}><Lanskap /></group>
      <group position={[8.6, 5.15, -2.88]}><Jam /></group>
    </G>
    <G id="laptop" position={[0, 0, -0.35]} rotation={[0, 0.08, 0]}><Laptop /></G>
    <G id="bingkai" position={[-3.0, 0, -0.95]} rotation={[0, 0.3, 0]}><Bingkai /></G>
    <G id="kamera" position={[-3.35, 0, 1.45]} rotation={[0, 0.2, 0]}><Kamera /></G>
    <G id="kotakpos" position={[3.45, 0, -1.2]} rotation={[0, -0.28, 0]}><KotakPos /></G>
    <G id="papan" position={[-10.28, 1.5, 6.2]} rotation={[0, Math.PI / 2, 0]}><PapanFoto /></G>
    <group position={[8.7, LANTAI, -2.1]}>{ISI.map(([id, s, b], i) => <G key={id} id={id} position={letakRak(i)}><group scale={s}>{b}</group></G>)}</group>
    <G id="kucing" position={[8.5, LANTAI + 5.36, -2.0]} rotation={[0, 0.2, 0]} scale={0.8}><Kucing diam /></G>
  </group>);
}
function Kirim() {
  const { scene } = useThree();
  useEffect(() => {
    const t = setTimeout(async () => {
      scene.updateMatrixWorld(true);
      const out = new THREE.Scene(); let n = 0; const tex: Record<string, string> = {}; const kunciTex = new Map<any, string>();
      const tambah = (geo: THREE.BufferGeometry, mw: THREE.Matrix4, m: any, warna: THREE.Color, id: string) => {
        const g = geo.clone().applyMatrix4(mw);
        for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(k)) g.deleteAttribute(k);
        let tk = "";
        if (m.map) {
          const img = m.map.image; const kk = img; if (!kunciTex.has(kk)) { const nm = "t" + kunciTex.size; kunciTex.set(kk, nm); const c = document.createElement("canvas"); const w = img.width, h = img.height, s = Math.min(1, 1600 / Math.max(w, h)); c.width = Math.round(w * s); c.height = Math.round(h * s); c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height); tex[nm] = c.toDataURL("image/png"); }
          tk = kunciTex.get(kk)!; m.map.updateMatrix(); const u = g.attributes.uv; const v = new THREE.Vector2(); for (let i = 0; i < u.count; i++) { v.set(u.getX(i), u.getY(i)).applyMatrix3(m.map.matrix); u.setXY(i, v.x, v.y); }
        } else g.deleteAttribute("uv");
        if (!m.vertexColors) g.deleteAttribute("color");
        const unlit = m.isMeshBasicMaterial || (m.emissive && m.emissiveIntensity > 0.5 && m.emissive.getHex() !== 0);
        const mm = new THREE.MeshStandardMaterial({ color: warna, roughness: m.roughness ?? 0.6, metalness: m.metalness ?? 0, vertexColors: !!m.vertexColors, side: THREE.DoubleSide });
        mm.name = [id, tk || "-", unlit ? "u" : "-", m.clearcoat ? "c" : "-", m.vertexColors ? "v" : "-", m.transparent ? "a" : "-", warna.getHexString(), (m.roughness ?? 0.6).toFixed(2), (m.metalness ?? 0).toFixed(2), n].join("|");
        const x = new THREE.Mesh(g, mm); x.name = "m" + n++; out.add(x);
      };
      scene.traverse((o: any) => {
        if (!o.isMesh) return; let p = o, id = ""; while (p && !id) { id = p.userData?.id ?? ""; p = p.parent; } if (!id || id === "-") return;
        const m = o.material; if (m.isShadowMaterial || m.opacity === 0) return;
        if (o.userData.lewati || (m.isMeshBasicMaterial && !m.map && !o.isInstancedMesh)) return;
        if (o.isInstancedMesh) { if (m.isMeshBasicMaterial) return; for (let i = 0; i < o.count; i++) { const M = new THREE.Matrix4(); o.getMatrixAt(i, M); const c = m.color.clone(); if (o.instanceColor) { const q = new THREE.Color(); o.getColorAt(i, q); c.multiply(q); } tambah(o.geometry, new THREE.Matrix4().multiplyMatrices(o.matrixWorld, M), m, c, id); } return; }
        tambah(o.geometry, o.matrixWorld, m, m.color, id);
      });
      const buf = (await new GLTFExporter().parseAsync(out, { binary: true })) as ArrayBuffer;
      const b = new Blob([buf]); const r = new FileReader(); r.onload = () => { (window as any).__glb = (r.result as string).split(",")[1]; (window as any).__tex = tex; (window as any).__n = n; }; r.readAsDataURL(b);
    }, 5000);
    return () => clearTimeout(t);
  }, [scene]);
  return null;
}
export default function E() {
  const [ok, set] = useState(false);
  useEffect(() => { Promise.all(["700 40px 'Plus Jakarta Sans Variable'", "800 40px 'Plus Jakarta Sans Variable'", "600 30px 'Plus Jakarta Sans Variable'"].map((f) => document.fonts.load(f))).then(() => set(true)); }, []);
  return <div style={{ position: "fixed", inset: 0, zIndex: 999, background: "#fff" }}>{ok && <Canvas camera={{ position: [0, 2, 20] }}><Suspense fallback={null}><Isi /><Kirim /></Suspense></Canvas>}</div>;
}
