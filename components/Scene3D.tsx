"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Jaringan3D from "./Jaringan3D";

/** Latar halaman utama: jaringan 3D yang berputar pelan dan mengikuti kursor. */
export function Scene3D({ diam = false }: { diam?: boolean }) {
  const grup = useRef<THREE.Group>(null);
  const kursor = useRef({ x: 0, y: 0 });
  // Di layar lebar jaringan berada di belakang foto, supaya nama tetap mudah dibaca.
  const lebar = useThree((s) => s.size.width >= 1024);
  const pusatX = lebar ? 4.6 : 0;
  const pusatY = lebar ? 0 : 2.6;

  useEffect(() => {
    // Latar tidak menerima event, jadi posisi kursor dibaca dari window.
    const gerak = (e: PointerEvent) => {
      kursor.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      kursor.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", gerak, { passive: true });
    return () => window.removeEventListener("pointermove", gerak);
  }, []);

  useFrame((_, delta) => {
    const g = grup.current;
    if (!g || diam) return;
    g.rotation.y += Math.min(delta, 0.1) * 0.06;
    g.rotation.x += (kursor.current.y * 0.25 - g.rotation.x) * 0.04;
    g.position.x += (pusatX + kursor.current.x * 0.5 - g.position.x) * 0.04;
  });

  return (
    <group ref={grup} position={[pusatX, pusatY, 0]} scale={lebar ? 1.35 : 0.95}>
      <Jaringan3D redup={lebar ? 0.7 : 0.45} besar={0.75} diam={diam} />
    </group>
  );
}
