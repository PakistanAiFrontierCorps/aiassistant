"use client";

import { Environment, OrbitControls } from "@react-three/drei";
import { Avatar } from "./Avatar";

export const Experience = () => {
    return (
        <>
            <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2} minPolarAngle={Math.PI / 3} />

            {/* Ambient Light for base illumination */}
            <ambientLight intensity={0.5} />

            {/* Directional Light for definition */}
            <directionalLight position={[5, 5, 5]} intensity={1} castShadow />

            {/* Environment map for realistic reflections */}
            <Environment preset="city" />

            {/* The 3D Character */}
            <group position-y={-1.5}>
                <Avatar />
            </group>
        </>
    );
};
