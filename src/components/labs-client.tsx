"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RobotBay } from "@/components/robot-bay";
import { Input } from "@/components/ui/input";
import { DOMAIN_CHECKS } from "@/lib/catalog";
import { computeDiffDriveKinematics, estimateUavFlight } from "@/lib/robotics-math";
import type { RobotKind } from "@/lib/robot-bay";

const BAYS: Array<{ kind: RobotKind; label: string; tool: string; story: string; workbench: string }> = [
  { kind: "ground", label: "Ground", tool: "Diff-drive bay", story: "Set wheel speed and track width. The cart turns when the two sides disagree.", workbench: "/workbench?tool=diffdrive" },
  { kind: "air", label: "Air", tool: "Quadrotor bay", story: "Mass, rotor thrust, and battery decide whether the aircraft can hover.", workbench: "/workbench?tool=uav" },
  { kind: "water", label: "Water", tool: "ROV bay", story: "Depth, surge, and hull volume decide whether the vehicle stays where you put it.", workbench: "/workbench?tool=inertia" },
  { kind: "space", label: "Space", tool: "Rover bay", story: "Slope and wheel speed are easy. The command still arrives minutes late.", workbench: "/workbench?tool=quaternion" },
  { kind: "humanoids", label: "Humanoids", tool: "Balance bay", story: "Cadence, lean, and stance decide whether the next step catches the fall.", workbench: "/workbench?tool=inertia" },
];

const DEFAULTS: Record<RobotKind, Record<string, string>> = {
  ground: { wheelRadius: "0.08", track: "0.42", leftRpm: "48", rightRpm: "62", maxRpm: "120" },
  air: { mass: "2.4", thrust: "1.6", rotors: "4", battery: "98", hoverPower: "280", throttle: "62", roll: "0", pitch: "0" },
  water: { mass: "18", length: "0.9", width: "0.42", height: "0.36", depth: "12", surge: "0.4" },
  space: { slope: "12", speed: "0.18", delayMin: "14", mass: "180" },
  humanoids: { cadence: "1.5", lean: "4", stance: "0.22", mass: "62" },
};

function parseNumber(value: string) {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted-foreground">{label}</span>
      <Input value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function LabsClient({ kind }: { kind: RobotKind }) {
  const bay = BAYS.find((item) => item.kind === kind) || BAYS[0];
  const [fields, setFields] = useState(DEFAULTS[bay.kind]);

  function update(key: string, value: string) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  const params = useMemo(() => {
    const next: Record<string, number> = {};
    for (const [key, value] of Object.entries(fields)) {
      next[key] = parseNumber(value) ?? 0;
    }
    return next;
  }, [fields]);

  const readout = useMemo(() => {
    if (bay.kind === "ground") {
      const invalid = [params.wheelRadius, params.track, params.maxRpm].some((value) => value <= 0)
        || [fields.wheelRadius, fields.track, fields.leftRpm, fields.rightRpm, fields.maxRpm].some((value) => parseNumber(value) === null);
      const result = computeDiffDriveKinematics({
        wheelRadiusM: Math.max(params.wheelRadius, 0.005),
        trackWidthM: Math.max(params.track, 0.02),
        maxWheelRpm: Math.max(params.maxRpm, 1),
        targetLinearMs: ((params.leftRpm + params.rightRpm) / 2) * Math.max(params.wheelRadius, 0.005) * ((2 * Math.PI) / 60),
        targetAngularRadS: ((params.rightRpm - params.leftRpm) * Math.max(params.wheelRadius, 0.005) * ((2 * Math.PI) / 60)) / Math.max(params.track, 0.05),
      });
      return {
        invalid,
        warn: !invalid && result.wheelSaturationPct > 100,
        rows: [
          ["Left wheel", `${params.leftRpm.toFixed(0)} rpm`],
          ["Right wheel", `${params.rightRpm.toFixed(0)} rpm`],
          ["Peak demand", `${Math.max(Math.abs(result.leftWheelRpm), Math.abs(result.rightWheelRpm)).toFixed(0)} rpm`],
          ["Saturation", `${result.wheelSaturationPct.toFixed(0)}%`],
        ],
        note: invalid ? "Wheel radius, track width, and motor limit must be greater than zero." : result.wheelSaturationPct > 100 ? "The commanded rpm exceeds the motor limit. The cart in the bay is showing a demand the motors cannot meet." : "Unequal wheel speeds yaw the cart. Saturation above 100% means the commanded rpm exceeds the motor limit.",
      };
    }
    if (bay.kind === "air") {
      const invalid = [params.mass, params.thrust, params.battery, params.hoverPower, params.rotors].some((value) => value <= 0)
        || Object.values(fields).some((value) => parseNumber(value) === null);
      const result = estimateUavFlight({
        auwKg: Math.max(params.mass, 0.05),
        rotorCount: Math.max(params.rotors, 1),
        maxThrustPerRotorKg: Math.max(params.thrust, 0.05),
        batteryWh: Math.max(params.battery, 1),
        hoverPowerW: Math.max(params.hoverPower, 5),
        avionicsW: 25,
      });
      return {
        invalid,
        warn: !invalid && result.thrustToWeight < 1.6,
        rows: [
          ["Thrust to weight", result.thrustToWeight.toFixed(2)],
          ["Hover throttle", `${result.estimatedHoverThrottlePct.toFixed(0)}%`],
          ["Hover time", `${result.estimatedHoverMinutes.toFixed(1)} min`],
          ["Regime", result.regime.replaceAll("_", " ")],
        ],
        note: invalid ? "Mass, rotor count, thrust, battery, and hover power must be greater than zero." : result.thrustToWeight < 1.6 ? "A thrust-to-weight below 1.6 is underpowered for gusts. Hover time follows the hover-power field, so raise that field when a heavier aircraft draws more power." : "Roll and pitch tilt the airframe. Hover time follows hover power and battery, not mass, until you change the hover-power field.",
      };
    }
    if (bay.kind === "water") {
      const invalid = [params.mass, params.length, params.width, params.height].some((value) => value <= 0)
        || Object.values(fields).some((value) => parseNumber(value) === null)
        || params.depth < 0;
      const volume = Math.max(0, params.length * params.width * params.height);
      const buoyancyKg = volume * 1025;
      const margin = buoyancyKg - params.mass;
      return {
        invalid,
        warn: !invalid && margin < 0,
        rows: [
          ["Displaced mass", `${buoyancyKg.toFixed(1)} kg`],
          ["Buoyancy margin", `${margin.toFixed(1)} kg`],
          ["Depth", `${params.depth.toFixed(1)} m`],
          ["Surge", `${params.surge.toFixed(2)} m/s`],
        ],
        note: invalid ? "Mass and hull dimensions must be greater than zero, and depth cannot be negative." : margin < 0 ? "The hull is heavier than the seawater it displaces. Thrusters have to hold depth. This is a planning estimate at 1025 kg/m³." : "This is a planning estimate using seawater at 1025 kg/m³. A negative margin means the hull sinks unless thrusters hold depth.",
      };
    }
    if (bay.kind === "space") {
      const problems = [
        parseNumber(fields.mass) === null || params.mass <= 0 ? "Mass must be greater than zero." : "",
        parseNumber(fields.speed) === null || params.speed < 0 ? "Speed cannot be negative." : "",
        parseNumber(fields.delayMin) === null || params.delayMin < 0 ? "Delay cannot be negative." : "",
        parseNumber(fields.slope) === null || Math.abs(params.slope) >= 90 ? "Slope must stay between -90° and 90°, exclusive." : "",
      ].filter(Boolean);
      const invalid = problems.length > 0;
      const grade = Math.tan((params.slope * Math.PI) / 180);
      return {
        invalid,
        warn: !invalid && Math.abs(params.slope) > 30,
        rows: [
          ["Mass", `${params.mass.toFixed(0)} kg`],
          ["Slope", `${params.slope.toFixed(1)}°`],
          ["Grade", `${(grade * 100).toFixed(1)}%`],
          ["Wheel speed", `${params.speed.toFixed(2)} m/s`],
          ["Command delay", `${params.delayMin.toFixed(0)} min`],
        ],
        note: invalid ? problems.join(" ") : Math.abs(params.slope) > 30 ? "A slope above 30° is a planning warning, not a measured slip angle. Grade grows quickly as the slope approaches vertical." : "The rover in the bay pitches with the slope. Delay is the one-way planning figure you enter; the vehicle has to stay safe until the reply arrives.",
      };
    }
    const support = params.stance / 2;
    const shift = Math.tan((params.lean * Math.PI) / 180) * 0.9;
    const stable = Math.abs(shift) < support && params.stance > 0;
    const invalid = params.mass <= 0 || params.stance <= 0 || params.cadence <= 0
      || Object.values(fields).some((value) => parseNumber(value) === null);
    return {
      invalid,
      warn: !invalid && !stable,
      rows: [
        ["Mass", `${params.mass.toFixed(0)} kg`],
        ["Lean", `${params.lean.toFixed(1)}°`],
        ["Stance", `${params.stance.toFixed(2)} m`],
        ["Balance", stable ? "Inside the stance" : "Outside the stance"],
      ],
      note: invalid ? "Mass, stance, and cadence must be greater than zero." : !stable ? "Lean has shifted the mass outside the stance. The next step has to catch the body." : "Lean shifts the mass sideways. If that shift leaves the stance width, the next step has to catch the body.",
    };
  }, [bay.kind, fields, params]);

  const labels: Record<RobotKind, Array<[string, string]>> = {
    ground: [["wheelRadius", "Wheel radius (m)"], ["track", "Track width (m)"], ["leftRpm", "Left wheel (rpm)"], ["rightRpm", "Right wheel (rpm)"], ["maxRpm", "Motor limit (rpm)"]],
    air: [["mass", "Mass (kg)"], ["thrust", "Thrust per rotor (kg)"], ["rotors", "Rotors"], ["battery", "Battery (Wh)"], ["hoverPower", "Hover power (W)"], ["roll", "Roll (deg)"], ["pitch", "Pitch (deg)"]],
    water: [["mass", "Mass (kg)"], ["length", "Hull length (m)"], ["width", "Hull width (m)"], ["height", "Hull height (m)"], ["depth", "Depth (m)"], ["surge", "Surge (m/s)"]],
    space: [["mass", "Mass (kg)"], ["slope", "Slope (deg)"], ["speed", "Wheel speed (m/s)"], ["delayMin", "Command delay (min)"]],
    humanoids: [["mass", "Mass (kg)"], ["cadence", "Cadence (Hz)"], ["lean", "Lean (deg)"], ["stance", "Stance width (m)"]],
  };

  const visualParams = readout.invalid
    ? Object.fromEntries(Object.entries(DEFAULTS[bay.kind]).map(([key, value]) => [key, Number(value)]))
    : params;

  return (
    <div className="shell py-8">
      <p className="text-xs font-medium text-muted-foreground">3D bays</p>
      <h1 className="mt-1 text-[1.75rem] leading-tight">{bay.tool}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{bay.story} Drag the model to orbit it. The readout uses the numbers for this robot type. Calculations stay in this browser.</p>
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <Link href="/lab" className="text-primary hover:underline">Open Lab recipes</Link>
        <Link href={`/domains/${bay.kind}`} className="text-primary hover:underline">Open the {bay.label.toLowerCase()} briefing</Link>
        <Link href={bay.workbench} className="text-primary hover:underline">Open the matching workbench tool</Link>
        {(DOMAIN_CHECKS[bay.kind] || []).slice(2, 3).map((check) => (
          <Link key={check.href} href={check.href} className="text-primary hover:underline">{check.label}</Link>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {BAYS.map((item) => (
          <Link
            key={item.kind}
            href={`/labs/${item.kind}`}
            aria-current={item.kind === bay.kind ? "page" : undefined}
            className={`rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors ${
              item.kind === bay.kind
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="panel self-start overflow-hidden">
          <RobotBay kind={bay.kind} params={visualParams} />
          <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
            {readout.invalid
              ? "Drag to orbit. The model is holding the last valid numbers until the inputs are valid again."
              : "Drag to orbit. The model follows the numbers on the right."}
          </p>
        </div>
        <div className="grid gap-3">
          <div className="panel grid gap-3 p-4 sm:grid-cols-2">
            {labels[bay.kind].map(([key, label]) => (
              <Field key={key} label={label} value={fields[key]} onChange={(value) => update(key, value)} />
            ))}
          </div>
          {readout.invalid ? <p className="text-sm text-destructive" role="alert">{readout.note}</p> : null}
          <dl className="grid grid-cols-2 gap-3">
            {readout.rows.map(([label, value]) => (
              <div key={label} className="panel p-4">
                <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-lg">{readout.invalid ? "—" : value}</dd>
              </div>
            ))}
          </dl>
          {!readout.invalid ? <p className={`text-sm leading-6 ${readout.warn ? "text-brass" : "text-muted-foreground"}`}>{readout.note}</p> : null}
        </div>
      </div>
    </div>
  );
}
