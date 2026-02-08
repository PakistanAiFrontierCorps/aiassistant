"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Experience } from "./Experience";
import { Html } from "@react-three/drei";

export default function Scene() {
  return (
    <div className="w-full h-screen bg-black">
      <Canvas
        shadows
        camera={{ position: [0, 0, 5], fov: 30 }}
        dpr={[1, 2]} // Optimization for pixel ratio
      >
        <color attach="background" args={["#0a0a0a"]} />
        <Suspense fallback={<Html center className="text-white">Loading Character...</Html>}>
          <Experience />
        </Suspense>
      </Canvas>
    </div>
  );
}
