"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Jaringan3D from "./Jaringan3D";
import { useKurangiGerak } from "@/lib/useGerak";

/** Mengecilkan jaringan di layar sempit supaya tidak terpotong. */
function Muat({ children }: { children: React.ReactNode }) {
  const rasio = useThree((s) => s.size.width / s.size.height);
  return <group scale={Math.min(1, rasio / 0.98)}>{children}</group>;
}

export default function JaringanKanvas({ aktif }: { aktif: boolean }) {
  const diam = useKurangiGerak();
  return (
    <Canvas
      camera={{ position: [0, 1.2, 11.6], fov: 48 }}
      dpr={[1, 1.75]}
      frameloop={aktif ? "always" : "never"}
      aria-label="Jaringan 3D 257 subbidang ilmu yang mengutip paper AI"
      role="img"
    >
      <fog attach="fog" args={["#0a0c15", 9.5, 19]} />
      <Muat>
        <Jaringan3D interaktif diam={diam} />
      </Muat>
      <OrbitControls enableZoom={false} enablePan={false} autoRotate={!diam} autoRotateSpeed={0.9} enableDamping />
    </Canvas>
  );
}
