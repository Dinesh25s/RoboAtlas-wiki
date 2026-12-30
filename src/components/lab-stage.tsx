"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Line, OrbitControls } from "@react-three/drei";
import { useMemo, useRef, type ReactNode } from "react";
import { Box3, MathUtils, Vector3, type Group } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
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
  reduced: boolean;
};

type ViewId = "three" | "front" | "side" | "top";

const VIEW_DIR: Record<ViewId, [number, number, number]> = {
  three: [1.15, 0.85, 1.25],
  front: [0, 0.35, 1.6],
  side: [1.7, 0.4, 0.05],
  top: [0.05, 1.8, 0.05],
};

function surface(kind: "metal" | "plastic" | "rubber" | "pcb" | "paint", color: string, active: boolean) {
  const props = {
    metal: { metalness: 0.72, roughness: 0.28 },
    plastic: { metalness: 0.08, roughness: 0.46 },
    rubber: { metalness: 0.02, roughness: 0.86 },
    pcb: { metalness: 0.18, roughness: 0.42 },
    paint: { metalness: 0.22, roughness: 0.38 },
  }[kind];
  return <meshStandardMaterial color={active ? "#f0d7a2" : color} {...props} />;
}

function Part({
  id,
  name,
  position,
  rotation,
  selected,
  highlight,
  labels,
  shown,
  labelOffset,
  showLabel = true,
  onSelect,
  children,
}: {
  id: string;
  name: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  selected: string | null;
  highlight: string | null;
  labels: boolean;
  shown: string[] | null;
  labelOffset?: [number, number, number];
  showLabel?: boolean;
  onSelect: (id: string) => void;
  children: ReactNode;
}) {
  if (shown && !shown.includes(id)) return null;
  const active = selected === id || highlight === id;
  return (
    <group position={position} rotation={rotation}>
      <group
        onClick={(event) => {
          event.stopPropagation();
          onSelect(id);
        }}
      >
        {children}
      </group>
      {labels && showLabel ? (
        <>
          <Line points={[[0, 0, 0], labelOffset || stagger(id)]} color={active ? "#c6f26a" : "#d7ddd4"} lineWidth={1} />
          <Html center position={labelOffset || stagger(id)} style={{ pointerEvents: "none" }} zIndexRange={[10, 0]}>
            <span className={`whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11px] leading-none shadow ${active ? "bg-[#c6f26a] text-[#10200a]" : "bg-[#0c100e]/90 text-[#f4f7f2]"}`}>
              {name}
            </span>
          </Html>
        </>
      ) : null}
      {active ? <mesh position={[0, -0.02, 0]}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color="#f0d7a2" /></mesh> : null}
    </group>
  );
}

function stagger(id: string): [number, number, number] {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 33 + id.charCodeAt(i)) % 7;
  const side = hash % 2 === 0 ? 1 : -1;
  return [side * (0.22 + (hash % 3) * 0.06), 0.2 + (hash % 4) * 0.07, side * 0.04];
}

function Rover({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const root = useRef<Group>(null);
  const wheels = useRef<Group>(null);
  useFrame((_, dt) => {
    if (root.current) {
      root.current.position.z = MathUtils.clamp(root.current.position.z + pose.drive * dt * 0.55, -0.8, 0.8);
      root.current.rotation.y += pose.turn * dt * 0.8;
    }
    if (wheels.current) wheels.current.rotation.x += pose.drive * dt * 4;
  });
  const names = Object.fromEntries(partsFor("rover").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  const e = pose.exploded ? 0.28 : 0;
  return (
    <group ref={root}>
      <Part id="chassis" name={names.chassis} {...common} labelOffset={[0, 0.2, 0]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.15, 0.06, 0.78]} />
          {surface("plastic", "#e7e1d4", pose.selected === "chassis" || pose.highlight === "chassis")}
        </mesh>
        {[[-0.42, 0.28], [0.42, 0.28], [-0.42, -0.28], [0.42, -0.28]].map(([x, z]) => (
          <mesh key={`${x}-${z}`} position={[x, 0.3, z]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.12, 10]} />
            {surface("metal", "#c5c0b4", false)}
          </mesh>
        ))}
      </Part>
      <group ref={wheels}>
        {([-0.52, 0.52] as const).flatMap((x) =>
          ([-0.34, 0.34] as const).map((z) => (
            <Part key={`${x}${z}`} id="wheels" name={names.wheels} position={[x, 0.16, z]} rotation={[0, 0, Math.PI / 2]} showLabel={x < 0 && z > 0} {...common}>
              <mesh castShadow>
                <cylinderGeometry args={[0.16, 0.16, 0.1, 22]} />
                {surface("rubber", "#2a2e33", pose.selected === "wheels" || pose.highlight === "wheels")}
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.07, 0.07, 0.11, 16]} />
                {surface("metal", "#d5dbe0", false)}
              </mesh>
            </Part>
          )),
        )}
      </group>
      <Part id="motors" name={names.motors} position={[0, 0.18, 0]} labelOffset={[-0.35, 0.05, 0]} {...common}>
        {([-0.38, 0.38] as const).flatMap((x) =>
          ([-0.22, 0.22] as const).map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.055, 0.055, 0.16, 14]} />
              {surface("paint", "#d6a23a", pose.selected === "motors")}
            </mesh>
          )),
        )}
      </Part>
      <Part id="casters" name={names.casters} position={[0, 0.08, -0.4 - e]} labelOffset={[0, -0.12, -0.1]} {...common}>
        <mesh castShadow><sphereGeometry args={[0.07, 14, 12]} />{surface("rubber", "#3a3f45", false)}</mesh>
      </Part>
      <Part id="battery" name={names.battery} position={[-0.22, 0.34 + e, 0.02]} labelOffset={[-0.28, 0.16, 0]} {...common}>
        <mesh castShadow><boxGeometry args={[0.38, 0.14, 0.24]} />{surface("plastic", "#1f4f78", pose.selected === "battery")}</mesh>
      </Part>
      <Part id="switch" name={names.switch} position={[-0.22, 0.46 + e, 0.16]} {...common}>
        <mesh castShadow><boxGeometry args={[0.1, 0.06, 0.06]} />{surface("plastic", "#a33b32", false)}</mesh>
      </Part>
      <Part id="driver" name={names.driver} position={[0.28, 0.32 + e, -0.16]} {...common}>
        <mesh castShadow><boxGeometry args={[0.28, 0.08, 0.22]} />{surface("pcb", "#8d2f2a", pose.selected === "driver")}</mesh>
        <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.16, 0.05, 0.12]} />{surface("metal", "#cfd5da", false)}</mesh>
      </Part>
      <Part id="controller" name={names.controller} position={[0.22, 0.32 + e, 0.16]} labelOffset={[0.28, 0.12, 0.1]} {...common}>
        <mesh castShadow><boxGeometry args={[0.34, 0.04, 0.2]} />{surface("pcb", "#1d6b45", pose.selected === "controller")}</mesh>
        <mesh position={[0, 0.04, 0]}><boxGeometry args={[0.12, 0.04, 0.12]} />{surface("plastic", "#1a1d22", false)}</mesh>
      </Part>
      <Part id="imu" name={names.imu} position={[0.02, 0.32 + e, 0.2]} {...common}>
        <mesh castShadow><boxGeometry args={[0.1, 0.03, 0.1]} />{surface("pcb", "#245c8a", false)}</mesh>
      </Part>
      <Part id="sonar" name={names.sonar} position={[0, 0.34, 0.46 + e]} {...common}>
        <mesh castShadow><boxGeometry args={[0.28, 0.08, 0.04]} />{surface("pcb", "#1f6b4a", false)}</mesh>
        <mesh position={[-0.07, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.04, 16]} />{surface("metal", "#d9dee3", false)}</mesh>
        <mesh position={[0.07, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.04, 16]} />{surface("metal", "#d9dee3", false)}</mesh>
      </Part>
      <JointArm
        base={pose.joints.base ?? 90}
        shoulder={pose.joints.shoulder ?? 70}
        elbow={pose.joints.elbow ?? 110}
        wrist={pose.joints.wrist ?? 90}
        grip={pose.joints.grip ?? 40}
        reduced={pose.reduced}
        names={names}
        common={common}
      />
    </group>
  );
}

function JointArm({
  base,
  shoulder,
  elbow,
  wrist,
  grip,
  reduced,
  names,
  common,
}: {
  base: number;
  shoulder: number;
  elbow: number;
  wrist: number;
  grip: number;
  reduced: boolean;
  names: Record<string, string>;
  common: { selected: string | null; highlight: string | null; labels: boolean; shown: string[] | null; onSelect: (id: string) => void };
}) {
  const gBase = useRef<Group>(null);
  const gShoulder = useRef<Group>(null);
  const gElbow = useRef<Group>(null);
  const gWrist = useRef<Group>(null);
  const gGrip = useRef<Group>(null);
  const cur = useRef({ base, shoulder, elbow, wrist, grip });
  useFrame((_, dt) => {
    const ease = (key: keyof typeof cur.current, target: number) => {
      cur.current[key] = reduced ? target : MathUtils.damp(cur.current[key], target, 7, dt);
    };
    ease("base", base);
    ease("shoulder", shoulder);
    ease("elbow", elbow);
    ease("wrist", wrist);
    ease("grip", grip);
    if (gBase.current) gBase.current.rotation.y = ((cur.current.base - 90) * Math.PI) / 180;
    if (gShoulder.current) gShoulder.current.rotation.x = ((cur.current.shoulder - 90) * Math.PI) / 180;
    if (gElbow.current) gElbow.current.rotation.x = ((cur.current.elbow - 90) * Math.PI) / 180;
    if (gWrist.current) gWrist.current.rotation.x = ((cur.current.wrist - 90) * Math.PI) / 180;
    if (gGrip.current) gGrip.current.scale.x = 0.7 + cur.current.grip / 120;
  });
  return (
    <group position={[0.08, 0.28, -0.02]}>
      <group ref={gBase}>
        <Part id="baseServo" name={names.baseServo} labelOffset={[0.22, -0.02, 0]} {...common}>
          <mesh castShadow><cylinderGeometry args={[0.09, 0.1, 0.1, 16]} />{surface("plastic", "#2f6f8f", common.selected === "baseServo")}</mesh>
        </Part>
        <group ref={gShoulder} position={[0, 0.1, 0]}>
          <Part id="shoulderServo" name={names.shoulderServo} {...common}>
            <mesh castShadow><boxGeometry args={[0.12, 0.1, 0.12]} />{surface("plastic", "#c9842a", false)}</mesh>
          </Part>
          <Part id="upperArm" name={names.upperArm} position={[0, 0.28, 0]} {...common}>
            <mesh castShadow><boxGeometry args={[0.07, 0.4, 0.07]} />{surface("metal", "#d5dde3", false)}</mesh>
          </Part>
          <group ref={gElbow} position={[0, 0.5, 0]}>
            <Part id="elbowServo" name={names.elbowServo} {...common}>
              <mesh castShadow><boxGeometry args={[0.1, 0.09, 0.1]} />{surface("plastic", "#c9842a", false)}</mesh>
            </Part>
            <mesh position={[0, 0.18, 0]} castShadow><boxGeometry args={[0.06, 0.28, 0.06]} />{surface("metal", "#e4eaee", false)}</mesh>
            <group ref={gWrist} position={[0, 0.34, 0]}>
              <Part id="wristServo" name={names.wristServo} {...common}>
                <mesh castShadow><boxGeometry args={[0.08, 0.07, 0.08]} />{surface("plastic", "#c9842a", false)}</mesh>
              </Part>
              <group ref={gGrip} position={[0, 0.06, 0]}>
                <Part id="gripper" name={names.gripper} {...common}>
                  <mesh position={[0, 0.02, 0]} castShadow><boxGeometry args={[0.12, 0.04, 0.06]} />{surface("plastic", "#d9d1c1", common.selected === "gripper")}</mesh>
                  <mesh position={[-0.045, 0.08, 0]} castShadow><boxGeometry args={[0.025, 0.09, 0.045]} />{surface("plastic", "#f0e6d2", common.selected === "gripper")}</mesh>
                  <mesh position={[0.045, 0.08, 0]} castShadow><boxGeometry args={[0.025, 0.09, 0.045]} />{surface("plastic", "#f0e6d2", common.selected === "gripper")}</mesh>
                </Part>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

function Arm({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const names = Object.fromEntries(partsFor("arm").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  const refs = {
    j1: useRef<Group>(null),
    j2: useRef<Group>(null),
    j3: useRef<Group>(null),
    j4: useRef<Group>(null),
    j5: useRef<Group>(null),
    j6: useRef<Group>(null),
  };
  const cur = useRef({ j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90 });
  useFrame((_, dt) => {
    (["j1", "j2", "j3", "j4", "j5", "j6"] as const).forEach((key) => {
      const target = pose.joints[key] ?? cur.current[key];
      cur.current[key] = pose.reduced ? target : MathUtils.damp(cur.current[key], target, 7, dt);
    });
    const rad = (key: keyof typeof cur.current) => ((cur.current[key] - 90) * Math.PI) / 180;
    if (refs.j1.current) refs.j1.current.rotation.y = rad("j1");
    if (refs.j2.current) refs.j2.current.rotation.x = rad("j2");
    if (refs.j3.current) refs.j3.current.rotation.x = rad("j3");
    if (refs.j4.current) refs.j4.current.rotation.y = rad("j4");
    if (refs.j5.current) refs.j5.current.rotation.x = rad("j5");
    if (refs.j6.current) refs.j6.current.rotation.y = rad("j6");
  });
  return (
    <group>
      <Part id="armBase" name={names.armBase} {...common}>
        <mesh position={[0, 0.08, 0]} castShadow><cylinderGeometry args={[0.26, 0.3, 0.16, 24]} />{surface("metal", "#3c4650", common.selected === "armBase")}</mesh>
      </Part>
      <group ref={refs.j1} position={[0, 0.2, 0]}>
        <group ref={refs.j2}>
          <Part id="j2" name={names.j2} {...common}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.11, 0.11, 0.18, 18]} />{surface("paint", "#e07a2f", false)}</mesh>
          </Part>
          <Part id="upper" name={names.upper} position={[0, 0.38, 0]} {...common}>
            <mesh castShadow><boxGeometry args={[0.12, 0.62, 0.12]} />{surface("paint", "#f0a15a", false)}</mesh>
          </Part>
          <group ref={refs.j3} position={[0, 0.72, 0]}>
            <Part id="j3" name={names.j3} {...common}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.09, 0.09, 0.16, 16]} />{surface("paint", "#e07a2f", false)}</mesh>
            </Part>
            <Part id="fore" name={names.fore} position={[0, 0.3, 0]} {...common}>
              <mesh castShadow><boxGeometry args={[0.1, 0.5, 0.1]} />{surface("paint", "#f3c08a", false)}</mesh>
            </Part>
            <group ref={refs.j4} position={[0, 0.58, 0]}>
              <Part id="j4" name={names.j4} {...common}><mesh castShadow><cylinderGeometry args={[0.07, 0.07, 0.12, 14]} />{surface("metal", "#d5dde3", false)}</mesh></Part>
              <group ref={refs.j5}>
                <Part id="j5" name={names.j5} position={[0, 0.1, 0]} {...common}><mesh castShadow><boxGeometry args={[0.09, 0.09, 0.09]} />{surface("paint", "#e07a2f", false)}</mesh></Part>
                <group ref={refs.j6}>
                  <Part id="j6" name={names.j6} position={[0, 0.18, 0]} {...common}><mesh castShadow><cylinderGeometry args={[0.06, 0.06, 0.08, 14]} />{surface("metal", "#e8eef2", false)}</mesh></Part>
                  <Part id="armGrip" name={names.armGrip} position={[0, 0.28, 0]} {...common}>
                    <mesh position={[-0.05, 0, 0]} castShadow><boxGeometry args={[0.03, 0.1, 0.04]} />{surface("plastic", "#f4efe4", false)}</mesh>
                    <mesh position={[0.05, 0, 0]} castShadow><boxGeometry args={[0.03, 0.1, 0.04]} />{surface("plastic", "#f4efe4", false)}</mesh>
                  </Part>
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
  const root = useRef<Group>(null);
  const legsRef = useRef<Array<Group | null>>([]);
  useFrame(({ clock }) => {
    if (!root.current) return;
    const t = clock.getElapsedTime() * pose.gaitSpeed;
    if (pose.reduced) return;
    if (pose.gait === "Trot") root.current.position.y = Math.abs(Math.sin(t * 5)) * 0.04;
    else if (pose.gait === "Sit") root.current.rotation.x = 0.25;
    else if (pose.gait === "Lie down") root.current.position.y = -0.16;
    else root.current.position.y = (pose.height - 0.5) * 0.15;
    legsRef.current.forEach((leg, index) => {
      if (!leg) return;
      const phase = pose.gait === "Trot" ? t * 6 + (index % 2 === 0 ? 0 : Math.PI) : 0;
      leg.rotation.x = pose.gait === "Sit" ? 0.7 : Math.sin(phase) * 0.45;
      const shin = leg.children[1];
      if (shin) shin.rotation.x = pose.gait === "Trot" ? 0.35 + Math.max(0, Math.sin(phase)) * 0.4 : 0.25;
    });
  });
  const names = Object.fromEntries(partsFor("dog").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  const legs: Array<[string, string, number, number]> = [
    ["flHip", "flLeg", 0.28, 0.2],
    ["frHip", "frLeg", 0.28, -0.2],
    ["rlHip", "flLeg", -0.28, 0.2],
    ["rrHip", "frLeg", -0.28, -0.2],
  ];
  return (
    <group ref={root}>
      <Part id="dogBody" name={names.dogBody} {...common}>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.78, 0.2, 0.34]} />{surface("paint", "#e8edf1", common.selected === "dogBody")}</mesh>
        <mesh position={[0, 0.64, 0]} castShadow><boxGeometry args={[0.5, 0.04, 0.22]} />{surface("metal", "#9aa3a0", false)}</mesh>
      </Part>
      <Part id="dogHead" name={names.dogHead} position={[0.46, 0.58, 0]} {...common}>
        <mesh castShadow><boxGeometry args={[0.2, 0.14, 0.18]} />{surface("plastic", "#2c333a", false)}</mesh>
        <mesh position={[0.1, 0, 0]}><boxGeometry args={[0.04, 0.05, 0.1]} />{surface("plastic", "#11181d", false)}</mesh>
        <mesh position={[0.12, 0.02, 0.04]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#c6f26a" emissive="#c6f26a" emissiveIntensity={0.6} /></mesh>
      </Part>
      <Part id="dogBattery" name={names.dogBattery} position={[-0.08, 0.4, 0]} {...common}><mesh castShadow><boxGeometry args={[0.26, 0.08, 0.2]} />{surface("plastic", "#1f4f78", false)}</mesh></Part>
      <Part id="dogCompute" name={names.dogCompute} position={[0.1, 0.66, 0]} {...common}><mesh castShadow><boxGeometry args={[0.2, 0.04, 0.16]} />{surface("pcb", "#1d6b45", false)}</mesh></Part>
      <Part id="dogImu" name={names.dogImu} position={[0, 0.66, 0.12]} {...common}><mesh><boxGeometry args={[0.06, 0.03, 0.06]} />{surface("pcb", "#245c8a", false)}</mesh></Part>
      {legs.map(([hip, leg, x, z], index) => (
        <group key={`${hip}${z}`} position={[x, 0.46, z]} ref={(node) => { legsRef.current[index] = node; }}>
          <Part id={hip} name={names[hip]} {...common}><mesh castShadow><sphereGeometry args={[0.055, 12, 10]} />{surface("metal", "#c9842a", false)}</mesh></Part>
          <group position={[0, -0.2, 0]}>
            <Part id={leg} name={names[leg]} showLabel={index < 2} {...common}>
              <mesh castShadow><boxGeometry args={[0.06, 0.28, 0.06]} />{surface("paint", "#d5dde3", false)}</mesh>
              <mesh position={[0.02, -0.2, 0]} rotation={[0.4, 0, 0]} castShadow><boxGeometry args={[0.05, 0.22, 0.05]} />{surface("metal", "#8b969e", false)}</mesh>
              <mesh position={[0.04, -0.32, 0]} castShadow><boxGeometry args={[0.08, 0.04, 0.07]} />{surface("rubber", "#2a2e33", false)}</mesh>
            </Part>
          </group>
        </group>
      ))}
    </group>
  );
}

function Drone({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const root = useRef<Group>(null);
  const props = useRef<Group>(null);
  useFrame((_, dt) => {
    if (props.current && pose.armed && !pose.reduced) props.current.rotation.y += dt * (6 + pose.throttle * 16);
    if (!root.current) return;
    const lift = pose.armed ? 0.25 + pose.throttle * 0.7 : 0.15;
    root.current.position.y = pose.reduced ? lift : MathUtils.damp(root.current.position.y, lift, 4, dt);
  });
  const names = Object.fromEntries(partsFor("drone").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  const arms: Array<[string, number, number]> = [["m1", -0.38, 0.38], ["m2", 0.38, 0.38], ["m3", -0.38, -0.38], ["m4", 0.38, -0.38]];
  return (
    <group ref={root}>
      <Part id="droneFrame" name={names.droneFrame} {...common}>
        <mesh castShadow><boxGeometry args={[0.28, 0.06, 0.28]} />{surface("plastic", "#2c333a", common.selected === "droneFrame")}</mesh>
        <mesh rotation={[0, Math.PI / 4, 0]} castShadow><boxGeometry args={[0.9, 0.03, 0.06]} />{surface("plastic", "#3d474f", false)}</mesh>
        <mesh rotation={[0, -Math.PI / 4, 0]} castShadow><boxGeometry args={[0.9, 0.03, 0.06]} />{surface("plastic", "#3d474f", false)}</mesh>
      </Part>
      {arms.map(([id, x, z]) => (
        <Part key={id} id={id} name={names[id]} position={[x, 0.05, z]} {...common}>
          <mesh castShadow><cylinderGeometry args={[0.05, 0.055, 0.08, 14]} />{surface("metal", "#c9842a", false)}</mesh>
        </Part>
      ))}
      <group ref={props}>
        <Part id="props" name={names.props} {...common}>
          {arms.map(([id, x, z]) => (
            <mesh key={id} position={[x, 0.11, z]} castShadow>
              <boxGeometry args={[0.36, 0.012, 0.035]} />
              {surface("plastic", "#f0e6d2", false)}
            </mesh>
          ))}
        </Part>
      </group>
      <Part id="fc" name={names.fc} position={[0, 0.08, 0]} {...common}><mesh castShadow><boxGeometry args={[0.14, 0.04, 0.14]} />{surface("pcb", "#1d6b45", false)}</mesh></Part>
      <Part id="droneBatt" name={names.droneBatt} position={[0, -0.08, 0]} {...common}><mesh castShadow><boxGeometry args={[0.22, 0.08, 0.1]} />{surface("plastic", "#1f4f78", false)}</mesh></Part>
      <Part id="droneCam" name={names.droneCam} position={[0.12, 0.02, 0.16]} {...common}><mesh castShadow><boxGeometry args={[0.06, 0.05, 0.06]} />{surface("plastic", "#15191d", false)}</mesh></Part>
      <Part id="droneRx" name={names.droneRx} position={[-0.1, 0.06, 0]} {...common}><mesh><boxGeometry args={[0.08, 0.03, 0.06]} />{surface("pcb", "#8d2f2a", false)}</mesh></Part>
    </group>
  );
}

function Board({ pose, onSelect }: { pose: StagePose; onSelect: (id: string) => void }) {
  const names = Object.fromEntries(partsFor("board").map((part) => [part.id, part.name]));
  const common = { selected: pose.selected, highlight: pose.highlight, labels: pose.labels, shown: pose.shown, onSelect };
  const on = Math.floor(pose.blink) % 2 === 0;
  return (
    <group position={[0, 0.06, 0]} rotation={[-0.18, 0.12, 0]}>
      <Part id="pcb" name={names.pcb} {...common}>
        <mesh castShadow receiveShadow><boxGeometry args={[1.15, 0.035, 0.78]} />{surface("pcb", "#1b6b45", common.selected === "pcb")}</mesh>
      </Part>
      <Part id="mcu" name={names.mcu} position={[0.02, 0.04, 0]} {...common}><mesh castShadow><boxGeometry args={[0.26, 0.04, 0.26]} />{surface("plastic", "#1a1d22", false)}</mesh></Part>
      <Part id="usb" name={names.usb} position={[-0.52, 0.06, -0.18]} {...common}><mesh castShadow><boxGeometry args={[0.16, 0.1, 0.14]} />{surface("metal", "#c5ced4", false)}</mesh></Part>
      <Part id="barrel" name={names.barrel} position={[-0.52, 0.06, 0.2]} rotation={[0, 0, Math.PI / 2]} {...common}><mesh castShadow><cylinderGeometry args={[0.06, 0.06, 0.12, 14]} />{surface("plastic", "#1a1d22", false)}</mesh></Part>
      <Part id="reg" name={names.reg} position={[-0.3, 0.04, 0.2]} {...common}><mesh castShadow><boxGeometry args={[0.1, 0.04, 0.08]} />{surface("plastic", "#2c333a", false)}</mesh></Part>
      <Part id="pin5v" name={names.pin5v} position={[0.38, 0.05, 0.28]} {...common}><mesh><boxGeometry args={[0.06, 0.06, 0.06]} />{surface("plastic", "#a33b32", false)}</mesh></Part>
      <Part id="pin3v3" name={names.pin3v3} position={[0.48, 0.05, 0.28]} {...common}><mesh><boxGeometry args={[0.06, 0.06, 0.06]} />{surface("plastic", "#c9842a", false)}</mesh></Part>
      <Part id="pinGnd" name={names.pinGnd} position={[0.28, 0.05, 0.28]} {...common}><mesh><boxGeometry args={[0.06, 0.06, 0.06]} />{surface("plastic", "#2c333a", false)}</mesh></Part>
      <Part id="digital" name={names.digital} position={[0.08, 0.05, -0.32]} {...common}><mesh castShadow><boxGeometry args={[0.62, 0.06, 0.07]} />{surface("plastic", "#e7e1d4", false)}</mesh></Part>
      <Part id="analog" name={names.analog} position={[0.16, 0.05, 0.32]} {...common}><mesh castShadow><boxGeometry args={[0.36, 0.06, 0.07]} />{surface("plastic", "#e7e1d4", false)}</mesh></Part>
      <Part id="led" name={names.led} position={[0.42, 0.05, -0.14]} {...common}><mesh><sphereGeometry args={[0.03, 12, 10]} /><meshStandardMaterial color={on ? "#f0d7a2" : "#5c584e"} emissive={on ? "#f0d7a2" : "#000000"} emissiveIntensity={on ? 0.8 : 0} /></mesh></Part>
      <Part id="reset" name={names.reset} position={[-0.32, 0.05, -0.24]} {...common}><mesh><cylinderGeometry args={[0.035, 0.035, 0.03, 12]} />{surface("plastic", "#a33b32", false)}</mesh></Part>
      <Part id="crystal" name={names.crystal} position={[0.24, 0.04, 0.02]} {...common}><mesh><boxGeometry args={[0.1, 0.025, 0.05]} />{surface("metal", "#d5dde3", false)}</mesh></Part>
    </group>
  );
}

function CameraRig({ view, machine, autoRotate, reduced }: { view: ViewId; machine: MachineId; autoRotate: boolean; reduced: boolean }) {
  const { camera, scene } = useThree();
  const controls = useRef<OrbitControlsImpl | null>(null);
  const goal = useRef(new Vector3(2.2, 1.6, 2.4));
  const look = useRef(new Vector3(0, 0.4, 0));
  const fitted = useRef("");
  const blend = useRef(1);
  useFrame((_, dt) => {
    const key = `${machine}:${view}`;
    if (fitted.current !== key) {
      const object = scene.getObjectByName("machine");
      if (!object) return;
      const box = new Box3().setFromObject(object);
      if (box.isEmpty()) return;
      const size = box.getSize(new Vector3());
      const center = box.getCenter(new Vector3());
      const radius = Math.max(size.x, size.y, size.z, 0.9);
      const dirSource = machine === "board" && view === "three" ? ([0.55, 1.35, 1.05] as const) : VIEW_DIR[view];
      const dir = new Vector3(...dirSource).normalize();
      const dist = radius * (machine === "arm" ? 2.35 : machine === "board" ? 2.45 : 2.05);
      goal.current.copy(center).addScaledVector(dir, dist);
      look.current.copy(center);
      fitted.current = key;
      blend.current = reduced ? 1 : 0;
      if (reduced) {
        camera.position.copy(goal.current);
        controls.current?.target.copy(look.current);
        controls.current?.update();
      }
    }
    if (blend.current < 1) {
      blend.current = Math.min(1, blend.current + dt * 2.6);
      const ease = 1 - (1 - blend.current) ** 3;
      camera.position.lerp(goal.current, 0.12 + ease * 0.2);
      if (controls.current) {
        controls.current.target.lerp(look.current, 0.18 + ease * 0.2);
        controls.current.update();
      }
      if (blend.current >= 1) {
        camera.position.copy(goal.current);
        controls.current?.target.copy(look.current);
        controls.current?.update();
      }
    }
  });
  return <OrbitControls ref={controls} enablePan={false} autoRotate={autoRotate} autoRotateSpeed={0.7} makeDefault minDistance={0.8} maxDistance={8} />;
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
  view: ViewId;
  autoRotate: boolean;
  onSelect: (id: string) => void;
}) {
  const bg = useMemo(() => "#070908", []);
  return (
    <div className="h-full min-h-[420px] overflow-hidden bg-[#070908]">
      <Canvas shadows camera={{ position: [2.2, 1.6, 2.4], fov: 40 }} dpr={[1, 1.75]} gl={{ antialias: true }}>
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[bg, 8, 16]} />
        <hemisphereLight args={["#f4efe4", "#2a3338", 0.7]} />
        <directionalLight castShadow position={[3.2, 5, 2.2]} intensity={1.35} shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-3, 2.2, -2]} intensity={0.45} color="#9ec4d4" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
          <circleGeometry args={[3.2, 64]} />
          <meshStandardMaterial color="#101412" roughness={0.9} />
        </mesh>
        <gridHelper args={[6, 16, "#3d4c55", "#2c3940"]} position={[0, 0.01, 0]} />
        <group name="machine">
          {machine === "rover" ? <Rover pose={pose} onSelect={onSelect} /> : null}
          {machine === "arm" ? <Arm pose={pose} onSelect={onSelect} /> : null}
          {machine === "dog" ? <Dog pose={pose} onSelect={onSelect} /> : null}
          {machine === "drone" ? <Drone pose={pose} onSelect={onSelect} /> : null}
          {machine === "board" ? <Board pose={pose} onSelect={onSelect} /> : null}
        </group>
        <ContactShadows position={[0, 0.01, 0]} opacity={0.45} scale={6} blur={2.2} />
        <Environment preset="warehouse" environmentIntensity={0.35} />
        <CameraRig view={view} machine={machine} autoRotate={autoRotate} reduced={pose.reduced} />
      </Canvas>
    </div>
  );
}

export function SimDogStage({ friction, payload, reduced }: { friction: number; payload: number; reduced: boolean }) {
  const pose: StagePose = {
    joints: {},
    drive: 0,
    turn: 0,
    gait: "Trot",
    gaitSpeed: 0.6 + friction,
    height: 0.5,
    throttle: 0,
    armed: false,
    blink: 0,
    exploded: false,
    labels: false,
    highlight: null,
    selected: null,
    shown: null,
    reduced,
  };
  return (
    <div className="h-72 overflow-hidden rounded-[22px] border border-border bg-[#070908]">
      <Canvas camera={{ position: [1.7, 1.15, 1.9], fov: 42 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#070908"]} />
        <hemisphereLight args={["#f4f7f2", "#121614", 0.8]} />
        <directionalLight position={[2, 4, 2]} intensity={1.2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.2, 32]} />
          <meshStandardMaterial color={friction < 0.4 ? "#2a2418" : "#101412"} />
        </mesh>
        <Dog pose={pose} onSelect={() => undefined} />
        <mesh position={[0, 0.78, 0]}>
          <boxGeometry args={[0.18 + payload * 0.04, 0.08, 0.16]} />
          <meshStandardMaterial color="#1d4f78" />
        </mesh>
      </Canvas>
    </div>
  );
}
