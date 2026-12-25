"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RobotBay } from "@/components/robot-bay";
import { Input } from "@/components/ui/input";
import { computeDiffDriveKinematics, estimateUavFlight } from "@/lib/robotics-math";
import type { RobotKind } from "@/lib/robot-bay";

const BAYS: Array<{ kind: RobotKind; label: string; tool: string; story: string }> = [
  { kind: "ground", label: "Ground", tool: "Diff-drive bay", story: "Set wheel speed and track width. The cart turns when the two sides disagree." },
  { kind: "air", label: "Air", tool: "Quadrotor bay", story: "Mass, rotor thrust, and battery decide whether the aircraft can hover." },
  { kind: "water", label: "Water", tool: "ROV bay", story: "Depth, surge, and hull volume decide whether the vehicle stays where you put it." },
  { kind: "space", label: "Space", tool: "Rover bay", story: "Slope and wheel speed are easy. The command still arrives minutes late." },
  { kind: "humanoids", label: "Humanoids", tool: "Balance bay", story: "Cadence, lean, and stance decide whether the next step catches the fall." },
];

const DEFAULTS: Record<RobotKind, Record<string, number>> = {
  ground: { wheelRadius: 0.08, track: 0.42, leftRpm: 48, rightRpm: 62, maxRpm: 120 },
  air: { mass: 2.4, thrust: 1.6, rotors: 4, battery: 98, hoverPower: 280, throttle: 62, roll: 0, pitch: 0 },
  water: { mass: 18, length: 0.9, width: 0.42, height: 0.36, depth: 12, surge: 0.4 },
  space: { slope: 12, speed: 0.18, delayMin: 14, mass: 180 },
  humanoids: { cadence: 1.5, lean: 4, stance: 0.22, mass: 62 },
};

function num(value: string, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted-foreground">{label}</span>
      <Input value={String(value)} onChange={(event) => onChange(num(event.target.value, value))} />
    </label>
  );
}

export function LabsClient({ kind }: { kind: RobotKind }) {
  const bay = BAYS.find((item) => item.kind === kind) || BAYS[0];
  const [params, setParams] = useState(DEFAULTS[bay.kind]);

  function update(key: string, value: number) {
    setParams((current) => ({ ...current, [key]: value }));
  }

  const readout = useMemo(() => {
    if (bay.kind === "ground") {
      const result = computeDiffDriveKinematics({
        wheelRadiusM: params.wheelRadius,
        trackWidthM: params.track,
        maxWheelRpm: params.maxRpm,
        targetLinearMs: ((params.leftRpm + params.rightRpm) / 2) * params.wheelRadius * ((2 * Math.PI) / 60),
        targetAngularRadS: ((params.rightRpm - params.leftRpm) * params.wheelRadius * ((2 * Math.PI) / 60)) / Math.max(params.track, 0.05),
      });
      const invalid = params.wheelRadius <= 0 || params.track <= 0;
      return {
        invalid,
        rows: [
          ["Left wheel", `${params.leftRpm.toFixed(0)} rpm`],
          ["Right wheel", `${params.rightRpm.toFixed(0)} rpm`],
          ["Peak demand", `${Math.max(Math.abs(result.leftWheelRpm), Math.abs(result.rightWheelRpm)).toFixed(0)} rpm`],
          ["Saturation", `${result.wheelSaturationPct.toFixed(0)}%`],
        ],
        note: invalid ? "Wheel radius and track width must be greater than zero." : "Unequal wheel speeds yaw the cart. Saturation above 100% means the commanded rpm exceeds the motor limit.",
      };
    }
    if (bay.kind === "air") {
      const invalid = params.mass <= 0 || params.thrust <= 0 || params.battery <= 0;
      const result = estimateUavFlight({
        auwKg: Math.max(params.mass, 0.05),
        rotorCount: params.rotors,
        maxThrustPerRotorKg: Math.max(params.thrust, 0.05),
        batteryWh: Math.max(params.battery, 1),
        hoverPowerW: params.hoverPower,
        avionicsW: 25,
      });
      return {
        invalid,
        rows: [
          ["Thrust to weight", result.thrustToWeight.toFixed(2)],
          ["Hover throttle", `${result.estimatedHoverThrottlePct.toFixed(0)}%`],
          ["Hover time", `${result.estimatedHoverMinutes.toFixed(1)} min`],
          ["Regime", result.regime.replaceAll("_", " ")],
        ],
        note: invalid ? "Mass, rotor thrust, and battery energy must be greater than zero." : "Roll and pitch tilt the airframe in the 3D bay. A thrust-to-weight below 1.6 is underpowered for gusts.",
      };
    }
    if (bay.kind === "water") {
      const volume = Math.max(0, params.length * params.width * params.height);
      const buoyancyKg = volume * 1025;
      const margin = buoyancyKg - params.mass;
      const invalid = params.mass <= 0 || params.length <= 0 || params.width <= 0 || params.height <= 0;
      return {
        invalid,
        rows: [
          ["Displaced mass", `${buoyancyKg.toFixed(1)} kg`],
          ["Buoyancy margin", `${margin.toFixed(1)} kg`],
          ["Depth", `${params.depth.toFixed(1)} m`],
          ["Surge", `${params.surge.toFixed(2)} m/s`],
        ],
        note: invalid ? "Mass and hull dimensions must be greater than zero." : "This is a planning estimate using seawater at 1025 kg/m³. A negative margin means the hull sinks unless thrusters hold depth.",
      };
    }
    if (bay.kind === "space") {
      const grade = Math.tan((params.slope * Math.PI) / 180);
      const invalid = params.mass <= 0 || params.speed < 0 || params.delayMin < 0;
      return {
        invalid,
        rows: [
          ["Slope", `${params.slope.toFixed(1)}°`],
          ["Grade", `${(grade * 100).toFixed(1)}%`],
          ["Wheel speed", `${params.speed.toFixed(2)} m/s`],
          ["Command delay", `${params.delayMin.toFixed(0)} min`],
        ],
        note: invalid ? "Mass cannot be negative, and speed and delay cannot be negative." : "The rover in the bay pitches with the slope. Delay is the one-way planning figure you enter; the vehicle has to stay safe until the reply arrives.",
      };
    }
    const support = params.stance / 2;
    const shift = Math.tan((params.lean * Math.PI) / 180) * 0.9;
    const stable = Math.abs(shift) < support && params.stance > 0;
    const invalid = params.mass <= 0 || params.stance <= 0 || params.cadence <= 0;
    return {
      invalid,
      rows: [
        ["Cadence", `${params.cadence.toFixed(2)} Hz`],
        ["Lean", `${params.lean.toFixed(1)}°`],
        ["Stance", `${params.stance.toFixed(2)} m`],
        ["Balance", stable ? "Inside the stance" : "Outside the stance"],
      ],
      note: invalid ? "Mass, stance, and cadence must be greater than zero." : "Lean shifts the mass sideways. If that shift leaves the stance width, the next step has to catch the body.",
    };
  }, [bay.kind, params]);

  const fields: Record<RobotKind, Array<[string, string]>> = {
    ground: [["wheelRadius", "Wheel radius (m)"], ["track", "Track width (m)"], ["leftRpm", "Left wheel (rpm)"], ["rightRpm", "Right wheel (rpm)"], ["maxRpm", "Motor limit (rpm)"]],
    air: [["mass", "Mass (kg)"], ["thrust", "Thrust per rotor (kg)"], ["rotors", "Rotors"], ["battery", "Battery (Wh)"], ["hoverPower", "Hover power (W)"], ["roll", "Roll (deg)"], ["pitch", "Pitch (deg)"]],
    water: [["mass", "Mass (kg)"], ["length", "Hull length (m)"], ["width", "Hull width (m)"], ["height", "Hull height (m)"], ["depth", "Depth (m)"], ["surge", "Surge (m/s)"]],
    space: [["mass", "Mass (kg)"], ["slope", "Slope (deg)"], ["speed", "Wheel speed (m/s)"], ["delayMin", "Command delay (min)"]],
    humanoids: [["mass", "Mass (kg)"], ["cadence", "Cadence (Hz)"], ["lean", "Lean (deg)"], ["stance", "Stance width (m)"]],
  };

  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">3D bays · one tool for each robot</p>
      <h1 className="mt-2 text-4xl sm:text-6xl">{bay.tool}</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">{bay.story} Drag the model to orbit it. Calculations stay in this browser.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {BAYS.map((item) => (
          <Link
            key={item.kind}
            href={`/labs/${item.kind}`}
            aria-current={item.kind === bay.kind ? "page" : undefined}
            className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] ${
              item.kind === bay.kind ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="panel self-start overflow-hidden">
          <RobotBay kind={bay.kind} params={params} />
          <p className="border-t border-border px-4 py-2 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">Drag to orbit · live model</p>
        </div>
        <div className="grid gap-3">
          <div className="panel grid gap-3 p-4 sm:grid-cols-2">
            {fields[bay.kind].map(([key, label]) => (
              <Field key={key} label={label} value={params[key]} onChange={(value) => update(key, value)} />
            ))}
          </div>
          {readout.invalid ? <p className="text-sm text-destructive" role="alert">{readout.note}</p> : null}
          <dl className="grid grid-cols-2 gap-3">
            {readout.rows.map(([label, value]) => (
              <div key={label} className="panel p-4">
                <dt className="font-mono text-[11px] uppercase text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-lg">{readout.invalid ? "—" : value}</dd>
              </div>
            ))}
          </dl>
          {!readout.invalid ? <p className="text-sm leading-6 text-muted-foreground">{readout.note}</p> : null}
        </div>
      </div>
    </div>
  );
}
