"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { Scene3D } from "./Scene3D";
import { useKurangiGerak, useLayarPertama, useWebGL } from "@/lib/useGerak";

export default function CanvasBackground() {
  const diam = useKurangiGerak();
  const terlihat = useLayarPertama();
  const webgl = useWebGL();
  if (!webgl) return null;
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 12], fov: 60 }} dpr={[1, 1.5]} frameloop={terlihat ? "always" : "never"}>
        <Suspense fallback={null}>
          <Scene3D diam={diam} />
        </Suspense>
      </Canvas>
    </div>
  );
}
