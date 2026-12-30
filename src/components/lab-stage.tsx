"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { partsFor, type MachineId } from "@/lib/lab-data";

export type StagePose = {
  joints: Record<string, number>;
  drive: number;
  turn: number;
  gait: string;
  gaitSpeed: number;
  height: number;
  throttle: number;
  armed: boolean;
  blink: number;
  exploded: boolean;
  labels: boolean;
  highlight: string | null;
  selected: string | null;
  shown: string[] | null;
};

function Mat({ color, active }: { color: string; active?: boolean }) {
  return <meshStandardMaterial color={active ? "#e7d7b8" : color} metalness={0.18} roughness={0.48} />;
}

function Part({
  id,
  position,
  rotation,
  args,
  color,
  kind,
  selected,
  highlight,
  labels,
  name,
  shown,
  onSelect,
}: {
  id: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  args: [number, number, number] | [number, number] | [number];
  color: string;
  kind: "box" | "cyl" | "sph";
  selected: string | null;
  highlight: string | null;
  labels: boolean;
  name: string;
  shown: string[] | null;
  onSelect: (id: string) => void;
}) {
  if (shown && !shown.includes(id)) return null;
  const active = selected === id || highlight === id;
  return (
    <mesh
      position={position}
      rotation={rotation}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(id);
      }}
    >
      {kind === "box" ? <boxGeometry args={args as [number, number, number]} /> : null}
      {kind === "cyl" ? <cylinderGeometry args={[args[0], args[0], args[1], 18]} /> : null}
      {kind === "sph" ? <sphereGeometry args={[args[0], 16, 12]} /> : null}
      <Mat color={color} active={active} />
      {labels ? (
        <Html distanceFactor={8} position={[0, 0.18, 0]}>
          <span className="rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">{name}</span>
        </Html>
      ) : null}
    </mesh>
  );
}

function Rover({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const group = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.position.z += pose.drive * dt * 0.6;
    group.current.rotation.y += pose.turn * dt;
  });
  const e = pose.exploded ? 0.35 : 0;
  const j = pose.joints;
  const names = Object.fromEntries(partsFor("rover").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  return (
    <group ref={group}>
      <Part id="chassis" name={names.chassis} kind="box" args={[1.4, 0.12, 0.9]} position={[0, 0.28, 0]} color="#d9d1c1" {...common} />
      {([-0.42, 0.42] as const).flatMap((x) =>
        ([-0.38, 0.38] as const).map((z) => (
          <Part key={`${x}-${z}`} id="wheels" name={names.wheels} kind="cyl" args={[0.18, 0.12]} rotation={[0, 0, Math.PI / 2]} position={[x, 0.18, z]} color="#2c3340" {...common} />
        )),
      )}
      <Part id="motors" name={names.motors} kind="box" args={[0.9, 0.12, 0.7]} position={[0, 0.22, 0]} color="#3d4a3a" {...common} />
      <Part id="casters" name={names.casters} kind="sph" args={[0.08]} position={[0, 0.1, -0.42 - e]} color="#8a8478" {...common} />
      <Part id="battery" name={names.battery} kind="box" args={[0.42, 0.16, 0.28]} position={[-0.28, 0.42 + e, 0]} color="#3d6f8c" {...common} />
      <Part id="switch" name={names.switch} kind="box" args={[0.12, 0.08, 0.08]} position={[-0.28, 0.54 + e, 0.18]} color="#8a4b3a" {...common} />
      <Part id="driver" name={names.driver} kind="box" args={[0.32, 0.1, 0.24]} position={[0.28, 0.4 + e, -0.18]} color="#8a4b3a" {...common} />
      <Part id="controller" name={names.controller} kind="box" args={[0.36, 0.06, 0.24]} position={[0.22, 0.4 + e, 0.18]} color="#1f4d3a" {...common} />
      <Part id="imu" name={names.imu} kind="box" args={[0.12, 0.04, 0.12]} position={[0.02, 0.4 + e, 0.18]} color="#c4a46a" {...common} />
      <Part id="sonar" name={names.sonar} kind="box" args={[0.28, 0.1, 0.08]} position={[0, 0.4, 0.5 + e]} color="#d9d1c1" {...common} />
      <group position={[0.15, 0.42, -0.05]} rotation={[0, ((j.base ?? 90) - 90) * (Math.PI / 180), 0]}>
        <Part id="baseServo" name={names.baseServo} kind="cyl" args={[0.1, 0.1]} position={[0, 0.08, 0]} color="#c4a46a" {...common} />
        <group position={[0, 0.16, 0]} rotation={[((j.shoulder ?? 75) - 90) * (Math.PI / 180), 0, 0]}>
          <Part id="shoulderServo" name={names.shoulderServo} kind="box" args={[0.12, 0.12, 0.12]} position={[0, 0.06, 0]} color="#a67c42" {...common} />
          <Part id="upperArm" name={names.upperArm} kind="box" args={[0.08, 0.42, 0.08]} position={[0, 0.3, 0]} color="#8fb4c8" {...common} />
          <group position={[0, 0.52, 0]} rotation={[((j.elbow ?? 120) - 90) * (Math.PI / 180), 0, 0]}>
            <Part id="elbowServo" name={names.elbowServo} kind="box" args={[0.1, 0.1, 0.1]} position={[0, 0, 0]} color="#a67c42" {...common} />
            <group position={[0, 0.28, 0]} rotation={[((j.wrist ?? 100) - 90) * (Math.PI / 180), 0, 0]}>
              <Part id="wristServo" name={names.wristServo} kind="box" args={[0.08, 0.08, 0.08]} position={[0, 0, 0]} color="#c4a46a" {...common} />
              <Part id="gripper" name={names.gripper} kind="box" args={[0.16, 0.06, 0.08 + (j.grip ?? 40) / 400]} position={[0, 0.1, 0]} color="#e7d7b8" {...common} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

function Arm({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const j = pose.joints;
  const names = Object.fromEntries(partsFor("arm").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  const rad = (key: string, fallback: number) => (((j[key] ?? fallback) - 90) * Math.PI) / 180;
  return (
    <group position={[0, 0.1, 0]}>
      <Part id="armBase" name={names.armBase} kind="cyl" args={[0.28, 0.16]} position={[0, 0.08, 0]} color="#2c3340" {...common} />
      <group rotation={[0, rad("j1", 90), 0]}>
        <group position={[0, 0.28, 0]} rotation={[rad("j2", 70), 0, 0]}>
          <Part id="j2" name={names.j2} kind="cyl" args={[0.12, 0.16]} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]} color="#c4a46a" {...common} />
          <Part id="upper" name={names.upper} kind="box" args={[0.12, 0.7, 0.12]} position={[0, 0.4, 0]} color="#8fb4c8" {...common} />
          <group position={[0, 0.78, 0]} rotation={[rad("j3", 110), 0, 0]}>
            <Part id="j3" name={names.j3} kind="cyl" args={[0.1, 0.14]} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]} color="#c4a46a" {...common} />
            <Part id="fore" name={names.fore} kind="box" args={[0.1, 0.55, 0.1]} position={[0, 0.32, 0]} color="#d9d1c1" {...common} />
            <group position={[0, 0.62, 0]} rotation={[0, rad("j4", 90), 0]}>
              <Part id="j4" name={names.j4} kind="cyl" args={[0.08, 0.12]} position={[0, 0, 0]} color="#a67c42" {...common} />
              <group rotation={[rad("j5", 90), 0, 0]}>
                <Part id="j5" name={names.j5} kind="box" args={[0.1, 0.1, 0.1]} position={[0, 0.1, 0]} color="#a67c42" {...common} />
                <group rotation={[0, rad("j6", 90), 0]}>
                  <Part id="j6" name={names.j6} kind="cyl" args={[0.07, 0.08]} position={[0, 0.18, 0]} color="#c4a46a" {...common} />
                  <Part id="armGrip" name={names.armGrip} kind="box" args={[0.18, 0.06, 0.08]} position={[0, 0.28, 0]} color="#e7d7b8" {...common} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

function Dog({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime() * pose.gaitSpeed;
    if (pose.gait === "Trot") group.current.position.y = 0.08 + Math.abs(Math.sin(t * 4)) * 0.04;
    else if (pose.gait === "Sit") group.current.position.y = -0.08;
    else if (pose.gait === "Lie down") group.current.position.y = -0.18;
    else group.current.position.y = (pose.height - 0.5) * 0.2;
  });
  const names = Object.fromEntries(partsFor("dog").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  const wave = pose.gait === "Wave" ? 0.5 : 0;
  return (
    <group ref={group}>
      <Part id="dogBody" name={names.dogBody} kind="box" args={[0.9, 0.22, 0.38]} position={[0, 0.55, 0]} color="#d9d1c1" {...common} />
      <Part id="dogHead" name={names.dogHead} kind="box" args={[0.22, 0.16, 0.2]} position={[0.52, 0.62, 0]} color="#2c3340" {...common} />
      <Part id="dogBattery" name={names.dogBattery} kind="box" args={[0.28, 0.1, 0.22]} position={[-0.1, 0.42, 0]} color="#3d6f8c" {...common} />
      <Part id="dogCompute" name={names.dogCompute} kind="box" args={[0.22, 0.06, 0.18]} position={[0.12, 0.7, 0]} color="#1f4d3a" {...common} />
      <Part id="dogImu" name={names.dogImu} kind="box" args={[0.08, 0.04, 0.08]} position={[0, 0.7, 0.12]} color="#c4a46a" {...common} />
      <Part id="flHip" name={names.flHip} kind="sph" args={[0.07]} position={[0.28, 0.48, 0.22]} color="#a67c42" {...common} />
      <Part id="frHip" name={names.frHip} kind="sph" args={[0.07]} position={[0.28, 0.48, -0.22]} color="#a67c42" {...common} />
      <Part id="rlHip" name={names.rlHip} kind="sph" args={[0.07]} position={[-0.28, 0.48, 0.22]} color="#a67c42" {...common} />
      <Part id="rrHip" name={names.rrHip} kind="sph" args={[0.07]} position={[-0.28, 0.48, -0.22]} color="#a67c42" {...common} />
      <Part id="flLeg" name={names.flLeg} kind="box" args={[0.08, 0.42, 0.08]} position={[0.28, 0.24 + wave, 0.22]} color="#8fb4c8" {...common} />
      <Part id="frLeg" name={names.frLeg} kind="box" args={[0.08, 0.42, 0.08]} position={[0.28, 0.24, -0.22]} color="#8fb4c8" {...common} />
      <mesh position={[-0.28, 0.24, 0.22]}><boxGeometry args={[0.08, 0.42, 0.08]} /><meshStandardMaterial color="#8fb4c8" /></mesh>
      <mesh position={[-0.28, 0.24, -0.22]}><boxGeometry args={[0.08, 0.42, 0.08]} /><meshStandardMaterial color="#8fb4c8" /></mesh>
    </group>
  );
}

function Drone({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const group = useRef<Group>(null);
  const props = useRef<Group>(null);
  useFrame((_, dt) => {
    if (props.current && pose.armed) props.current.rotation.y += dt * (4 + pose.throttle * 12);
    if (!group.current) return;
    const lift = pose.armed ? pose.throttle * 0.8 : 0;
    group.current.position.y += (lift - group.current.position.y) * Math.min(1, dt * 2);
  });
  const names = Object.fromEntries(partsFor("drone").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  return (
    <group ref={group} position={[0, 0.4, 0]}>
      <Part id="droneFrame" name={names.droneFrame} kind="box" args={[0.7, 0.08, 0.18]} position={[0, 0, 0]} color="#2c3340" {...common} />
      <Part id="m1" name={names.m1} kind="cyl" args={[0.06, 0.08]} position={[-0.42, 0.06, 0.42]} color="#c4a46a" {...common} />
      <Part id="m2" name={names.m2} kind="cyl" args={[0.06, 0.08]} position={[0.42, 0.06, 0.42]} color="#c4a46a" {...common} />
      <Part id="m3" name={names.m3} kind="cyl" args={[0.06, 0.08]} position={[-0.42, 0.06, -0.42]} color="#c4a46a" {...common} />
      <Part id="m4" name={names.m4} kind="cyl" args={[0.06, 0.08]} position={[0.42, 0.06, -0.42]} color="#c4a46a" {...common} />
      <group ref={props}>
        <Part id="props" name={names.props} kind="box" args={[0.42, 0.015, 0.04]} position={[-0.42, 0.12, 0.42]} color="#e7d7b8" {...common} />
        <mesh position={[0.42, 0.12, 0.42]}><boxGeometry args={[0.42, 0.015, 0.04]} /><meshStandardMaterial color="#e7d7b8" /></mesh>
        <mesh position={[-0.42, 0.12, -0.42]}><boxGeometry args={[0.42, 0.015, 0.04]} /><meshStandardMaterial color="#e7d7b8" /></mesh>
        <mesh position={[0.42, 0.12, -0.42]}><boxGeometry args={[0.42, 0.015, 0.04]} /><meshStandardMaterial color="#e7d7b8" /></mesh>
      </group>
      <mesh position={[0, 0, 0.42]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.7, 0.06, 0.12]} /><meshStandardMaterial color="#2c3340" /></mesh>
      <Part id="fc" name={names.fc} kind="box" args={[0.18, 0.05, 0.18]} position={[0, 0.08, 0]} color="#1f4d3a" {...common} />
      <Part id="droneBatt" name={names.droneBatt} kind="box" args={[0.28, 0.1, 0.14]} position={[0, -0.1, 0]} color="#3d6f8c" {...common} />
      <Part id="droneCam" name={names.droneCam} kind="box" args={[0.08, 0.06, 0.08]} position={[0.2, 0.02, 0.12]} color="#111111" {...common} />
      <Part id="droneRx" name={names.droneRx} kind="box" args={[0.1, 0.04, 0.08]} position={[-0.16, 0.08, 0]} color="#8a4b3a" {...common} />
    </group>
  );
}

function Board({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const names = Object.fromEntries(partsFor("board").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  const on = Math.floor(pose.blink) % 2 === 0;
  return (
    <group rotation={[-0.85, 0.15, 0]} position={[0, 0.45, 0]}>
      <Part id="pcb" name={names.pcb} kind="box" args={[1.3, 0.04, 0.9]} position={[0, 0, 0]} color="#1f4d3a" {...common} />
      <Part id="mcu" name={names.mcu} kind="box" args={[0.28, 0.06, 0.28]} position={[0.05, 0.05, 0]} color="#1b1d22" {...common} />
      <Part id="usb" name={names.usb} kind="box" args={[0.18, 0.12, 0.16]} position={[-0.62, 0.06, -0.22]} color="#c0c4c8" {...common} />
      <Part id="barrel" name={names.barrel} kind="cyl" args={[0.07, 0.12]} rotation={[0, 0, Math.PI / 2]} position={[-0.62, 0.06, 0.22]} color="#1b1d22" {...common} />
      <Part id="reg" name={names.reg} kind="box" args={[0.12, 0.06, 0.1]} position={[-0.38, 0.05, 0.22]} color="#2c3340" {...common} />
      <Part id="pin5v" name={names.pin5v} kind="box" args={[0.08, 0.08, 0.08]} position={[0.42, 0.06, 0.32]} color="#8a4b3a" {...common} />
      <Part id="pin3v3" name={names.pin3v3} kind="box" args={[0.08, 0.08, 0.08]} position={[0.52, 0.06, 0.32]} color="#c4a46a" {...common} />
      <Part id="pinGnd" name={names.pinGnd} kind="box" args={[0.08, 0.08, 0.08]} position={[0.32, 0.06, 0.32]} color="#2c3340" {...common} />
      <Part id="digital" name={names.digital} kind="box" args={[0.7, 0.08, 0.08]} position={[0.1, 0.06, -0.38]} color="#d9d1c1" {...common} />
      <Part id="analog" name={names.analog} kind="box" args={[0.4, 0.08, 0.08]} position={[0.2, 0.06, 0.38]} color="#d9d1c1" {...common} />
      <Part id="led" name={names.led} kind="sph" args={[0.04]} position={[0.48, 0.08, -0.18]} color={on ? "#e7d7b8" : "#5c584e"} {...common} />
      <Part id="reset" name={names.reset} kind="cyl" args={[0.04, 0.04]} position={[-0.4, 0.06, -0.28]} color="#8a4b3a" {...common} />
      <Part id="crystal" name={names.crystal} kind="box" args={[0.1, 0.04, 0.06]} position={[0.28, 0.05, 0.02]} color="#c0c4c8" {...common} />
    </group>
  );
}

export function LabStage({
  machine,
  pose,
  view,
  autoRotate,
  onSelect,
}: {
  machine: MachineId;
  pose: StagePose;
  view: "three" | "front" | "side" | "top";
  autoRotate: boolean;
  onSelect: (id: string) => void;
}) {
  const camera = useMemo(() => {
    if (view === "front") return [0, 1.1, 3.2] as [number, number, number];
    if (view === "side") return [3.2, 1.1, 0] as [number, number, number];
    if (view === "top") return [0.01, 3.4, 0.01] as [number, number, number];
    if (machine === "arm") return [2.1, 1.8, 2.3] as [number, number, number];
    if (machine === "drone") return [1.6, 1.2, 1.8] as [number, number, number];
    if (machine === "board") return [0.2, 1.5, 1.8] as [number, number, number];
    return [2.3, 1.6, 2.5] as [number, number, number];
  }, [view, machine]);

  return (
    <div className="h-[340px] overflow-hidden rounded-2xl border border-border bg-[#10151a] sm:h-[480px]">
      <Canvas camera={{ position: camera, fov: 42 }} dpr={[1, 1.6]}>
        <color attach="background" args={["#10151a"]} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[3, 5, 2]} intensity={1.15} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <circleGeometry args={[2.6, 48]} />
          <meshStandardMaterial color="#1a2228" />
        </mesh>
        {machine === "rover" ? <Rover pose={pose} onSelect={onSelect} /> : null}
        {machine === "arm" ? <Arm pose={pose} onSelect={onSelect} /> : null}
        {machine === "dog" ? <Dog pose={pose} onSelect={onSelect} /> : null}
        {machine === "drone" ? <Drone pose={pose} onSelect={onSelect} /> : null}
        {machine === "board" ? <Board pose={pose} onSelect={onSelect} /> : null}
        <OrbitControls enablePan={false} autoRotate={autoRotate} autoRotateSpeed={0.8} />
      </Canvas>
    </div>
  );
}
