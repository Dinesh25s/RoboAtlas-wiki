"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useRef } from "react";
import type { Group } from "three";

function Rover() {
  const root = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!root.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.25) * 0.35;
  });
  return (
    <group ref={root} position={[0.4, -0.15, 0]} rotation={[0, -0.6, 0]}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[1.5, 0.08, 0.95]} />
        <meshStandardMaterial color="#d7ddd4" metalness={0.2} roughness={0.4} />
      </mesh>
      {([-0.62, 0.62] as const).flatMap((x) =>
        ([-0.42, 0.42] as const).map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.2, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.12, 22]} />
            <meshStandardMaterial color="#1b1f1c" roughness={0.8} />
          </mesh>
        )),
      )}
      <mesh position={[-0.2, 0.42, 0]} castShadow>
        <boxGeometry args={[0.42, 0.16, 0.28]} />
        <meshStandardMaterial color="#1d4f78" roughness={0.45} />
      </mesh>
      <mesh position={[0.28, 0.4, 0.16]} castShadow>
        <boxGeometry args={[0.36, 0.05, 0.22]} />
        <meshStandardMaterial color="#1d6b45" roughness={0.4} />
      </mesh>
      <group position={[0.1, 0.36, -0.05]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.08, 0.5, 0.08]} />
          <meshStandardMaterial color="#d5dde3" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0.08, 0.58, 0]} rotation={[0, 0, -0.7]} castShadow>
          <boxGeometry args={[0.07, 0.42, 0.07]} />
          <meshStandardMaterial color="#e7eee8" metalness={0.5} roughness={0.32} />
        </mesh>
        <mesh position={[0.28, 0.74, 0]} castShadow>
          <boxGeometry args={[0.12, 0.04, 0.08]} />
          <meshStandardMaterial color="#c6f26a" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

export function HomeHero() {
  return (
    <div className="absolute inset-0">
      <Canvas camera={{ position: [2.4, 1.5, 2.6], fov: 38 }} dpr={[1, 1.6]} gl={{ antialias: true }}>
        <color attach="background" args={["#070908"]} />
        <hemisphereLight args={["#f4f7f2", "#121614", 0.7]} />
        <directionalLight position={[3, 5, 2]} intensity={1.4} />
        <directionalLight position={[-3, 2, -2]} intensity={0.4} color="#c6f26a" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <circleGeometry args={[4, 48]} />
          <meshStandardMaterial color="#101412" roughness={0.9} />
        </mesh>
        <gridHelper args={[8, 18, "#243028", "#161c18"]} />
        <Rover />
        <ContactShadows opacity={0.45} scale={8} blur={2.4} />
      </Canvas>
    </div>
  );
}
