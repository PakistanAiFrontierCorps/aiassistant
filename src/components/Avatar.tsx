"use client";

import React, { useRef, useEffect } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useChatStore } from "@/hooks/useChatStore";

// Using the locally downloaded girl avatar
const AVATAR_URL = "/woman.glb";

export function Avatar() {
    const group = useRef<THREE.Group>(null);

    // Load the model
    const { scene, animations } = useGLTF(AVATAR_URL);
    const { actions } = useAnimations(animations, group);
    const { isTalking } = useChatStore();

    useEffect(() => {
        // Standard RPM Idle animation if present
        if (actions && actions["Idle"]) {
            actions["Idle"].play();
        }
    }, [actions]);

    useFrame((state) => {
        if (group.current) {
            // Subtle breathing movement
            group.current.position.y = -1.5 + Math.sin(state.clock.elapsedTime) * 0.01;
            // Subtle rotation
            group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;

            // Face the camera
            const targetRotation = new THREE.Vector3(0, 0, 5);
            group.current.lookAt(targetRotation);
        }

        // Lip-sync simulation
        let headMesh: THREE.SkinnedMesh | undefined;
        group.current?.traverse((child) => {
            // Check for common mesh names for heads
            if ((child as THREE.SkinnedMesh).morphTargetInfluences &&
                (child.name.includes("Head") || child.name.includes("Wolf3D_Head"))) {
                headMesh = child as THREE.SkinnedMesh;
            }
        });

        if (headMesh && headMesh.morphTargetInfluences && headMesh.morphTargetDictionary) {
            const mouthOpenIndex = headMesh.morphTargetDictionary["mouthOpen"];
            const targetIndex = mouthOpenIndex !== undefined ? mouthOpenIndex : headMesh.morphTargetDictionary["viseme_aa"];

            if (targetIndex !== undefined) {
                if (isTalking) {
                    headMesh.morphTargetInfluences[targetIndex] = Math.abs(Math.sin(state.clock.elapsedTime * 15)) * 0.5;
                } else {
                    headMesh.morphTargetInfluences[targetIndex] = THREE.MathUtils.lerp(headMesh.morphTargetInfluences[targetIndex], 0, 0.2);
                }
            }
        }
    });

    return (
        <group ref={group} dispose={null}>
            <primitive object={scene} scale={1.8} />
        </group>
    );
}

useGLTF.preload(AVATAR_URL);
