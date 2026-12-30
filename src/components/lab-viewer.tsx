"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useState } from "react";
import type { LabRecipe } from "@/lib/lab";

type PartMesh = {
  name: string;
  position: [number, number, number];
  size: [number, number, number];
  color: string;
};

function partsFor(recipe: LabRecipe, assembled: number, exploded: boolean): PartMesh[] {
  const palette = ["#7eb8c4", "#e0c48a", "#8faf84", "#8fb4c8", "#d4a090", "#f0e6d2", "#c9d4dc", "#b7c9a8"];
  return recipe.parts.map((part, index) => {
    const visible = index < assembled;
    const spread = exploded ? 0.55 : 0;
    const angle = (index / Math.max(recipe.parts.length, 1)) * Math.PI * 2;
    const x = Math.cos(angle) * (0.35 + spread);
    const z = Math.sin(angle) * (0.35 + spread);
    const y = 0.18 + (index % 3) * 0.16 + (exploded ? index * 0.08 : 0);
    return {
      name: part.name,
      position: visible ? [x, y, z] : [x, y + 1.4, z],
          size: [0.48, 0.18 + (index % 2) * 0.1, 0.32],
      color: palette[index % palette.length],
    };
  });
}

export function LabViewer({
  recipe,
  assembled,
  exploded,
  selected,
  onSelect,
}: {
  recipe: LabRecipe;
  assembled: number;
  exploded: boolean;
  selected: string | null;
  onSelect: (name: string) => void;
}) {
  const meshes = useMemo(() => partsFor(recipe, assembled, exploded), [recipe, assembled, exploded]);
  const [hover, setHover] = useState<string | null>(null);

  return (
    <div className="h-[340px] overflow-hidden rounded-2xl border border-border bg-[#10151a] sm:h-[460px]">
      <Canvas camera={{ position: [2.2, 1.55, 2.3], fov: 42 }} dpr={[1, 1.6]}>
        <color attach="background" args={["#10151a"]} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 5, 2]} intensity={1.1} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <circleGeometry args={[2.4, 48]} />
          <meshStandardMaterial color="#1a2228" />
        </mesh>
        {meshes.map((part) => (
          <mesh
            key={part.name}
            position={part.position}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(part.name);
            }}
            onPointerOver={() => setHover(part.name)}
            onPointerOut={() => setHover(null)}
          >
            <boxGeometry args={part.size} />
            <meshStandardMaterial
              color={selected === part.name || hover === part.name ? "#e7d7b8" : part.color}
              metalness={0.2}
              roughness={0.45}
            />
          </mesh>
        ))}
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  );
}
