"use client";

import { useState } from "react";

const ERAS = [
  {
    id: "era-1",
    label: "Era 1",
    title: "Industrial & Kinematics",
    years: "1960s–1990s",
    hardware: "Hydraulic and electric arms, PLCs, teach pendants",
    software: "Vendor controllers, DH parameters, offline programming",
    breakthrough: "Repeatable joint motion on a factory cell",
    bottleneck: "Each cell was a closed stack. Frames, units, and programs did not travel between vendors.",
  },
  {
    id: "era-2",
    label: "Era 2",
    title: "Modular Autonomy & ROS",
    years: "2007–2020",
    hardware: "PR2-class research robots, 2D LiDAR, early depth cameras",
    software: "ROS 1, Gazebo Classic, MoveIt, the first Nav stacks",
    breakthrough: "A shared message bus and package graph",
    bottleneck: "ROS 1 has no built-in security or real-time contract. Noetic ended in May 2025.",
  },
  {
    id: "era-3",
    label: "Era 3",
    title: "Sim-to-Real, ROS 2 & Physical AI",
    years: "2021–2026",
    hardware: "Jetson Orin, 3D LiDAR, RGB-D, humanoid prototypes",
    software: "ROS 2 Jazzy / Lyrical, Nav2, PX4, MuJoCo, Isaac Lab, LeRobot",
    breakthrough: "Policies trained in simulation and deployed on hardware",
    bottleneck: "Distro, Ubuntu, Gazebo, and JetPack versions still have to match. Kilted and Ionic are already ending.",
  },
  {
    id: "era-4",
    label: "Era 4",
    title: "General-Purpose Fleet & Embodied Autonomy",
    years: "Next",
    hardware: "Mixed AMR, aerial, and humanoid fleets on one site",
    software: "Fleet middleware, recorded MCAP, watchdog lifecycle, VLA policies",
    breakthrough: "One operations loop across robot types",
    bottleneck: "Still unsolved in the field: discovery on lossy links, license boundaries, and models that fail outside the training envelope.",
  },
] as const;

export function LifecycleStrip() {
  const [active, setActive] = useState<(typeof ERAS)[number]["id"]>("era-3");
  const era = ERAS.find((item) => item.id === active) || ERAS[2];

  return (
    <section className="mt-12">
      <h2 className="text-lg">Robotics lifecycle</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Four eras. Open one to see the hardware, stack, breakthrough, and the bottleneck that still shows up on a robot.
      </p>
      <div className="mt-4 grid gap-2 md:grid-cols-4">
        {ERAS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item.id)}
            aria-pressed={active === item.id}
            className={`float-card px-3 py-3 text-left transition-colors duration-150 ${
              active === item.id ? "ring-2 ring-primary/40" : "hover:-translate-y-0.5"
            }`}
          >
            <p className="font-mono text-[11px] text-muted-foreground">{item.label} · {item.years}</p>
            <p className="mt-1 text-sm font-medium">{item.title}</p>
          </button>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto border border-border">
        <table className="data-table">
          <tbody>
            <tr><th className="w-36">Hardware</th><td>{era.hardware}</td></tr>
            <tr><th>Software</th><td>{era.software}</td></tr>
            <tr><th>Breakthrough</th><td>{era.breakthrough}</td></tr>
            <tr><th>Bottleneck</th><td>{era.bottleneck}</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
