"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { resources } from "@/lib/catalog";
import {
  calculateNav2CostmapParams,
  computeDiffDriveKinematics,
  computeUrdfInertia,
  estimateSensorBandwidth,
  estimateUavFlight,
  eulerDegToQuaternion,
  generateTfTreePreset,
  generateWorkbenchCardYaml,
  quaternionToEuler,
  type InertiaShape,
  type TfTreePresetKey,
} from "@/lib/robotics-math";

const TOOLS = [
  ["quaternion", "Pose"],
  ["inertia", "Inertia"],
  ["bandwidth", "Bandwidth"],
  ["diffdrive", "Diff drive"],
  ["uav", "UAV thrust"],
  ["costmap", "Costmap"],
  ["tftree", "TF tree"],
  ["yaml", "Card YAML"],
  ["inspector", "Stack inspector"],
] as const;

type ToolId = (typeof TOOLS)[number][0];

function num(value: string, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function WorkbenchClient() {
  const params = useSearchParams();
  const initial = (params.get("tool") as ToolId) || "quaternion";
  const [tool, setTool] = useState<ToolId>(TOOLS.some(([id]) => id === initial) ? initial : "quaternion");

  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">Bench · nine local instruments</p>
      <h1 className="mt-2 text-4xl sm:text-6xl">Measure it before the robot moves.</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Pose, inertia, bandwidth, drive limits, and hover time stay in this browser. Nothing is uploaded.</p>
      <a href="/labs/ground" className="mt-4 inline-block text-sm text-brass">Open the 3D bays for ground, air, water, space, and humanoids</a>
      <div className="mt-6 flex flex-wrap gap-2">
        {TOOLS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTool(id)}
            className={`rounded-full px-3 py-1.5 text-sm ${tool === id ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {tool === "quaternion" ? <PoseTool /> : null}
        {tool === "inertia" ? <InertiaTool /> : null}
        {tool === "bandwidth" ? <BandwidthTool /> : null}
        {tool === "diffdrive" ? <DiffTool /> : null}
        {tool === "uav" ? <UavTool /> : null}
        {tool === "costmap" ? <CostmapTool /> : null}
        {tool === "tftree" ? <TfTool /> : null}
        {tool === "yaml" ? <YamlTool /> : null}
        {tool === "inspector" ? <InspectorTool /> : null}
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted-foreground">{label}</span>
      <Input value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function PoseTool() {
  const [q, setQ] = useState({ x: "0", y: "0", z: "0.707107", w: "0.707107" });
  const result = useMemo(() => quaternionToEuler({ x: num(q.x), y: num(q.y), z: num(q.z), w: num(q.w) }), [q]);
  const [euler, setEuler] = useState({ roll: "0", pitch: "0", yaw: "90" });
  const converted = eulerDegToQuaternion(num(euler.roll), num(euler.pitch), num(euler.yaw));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="panel space-y-3 p-5">
        <h2 className="text-2xl">Quaternion to RPY</h2>
        <div className="grid grid-cols-2 gap-3">
          {(["x", "y", "z", "w"] as const).map((key) => (
            <Field key={key} label={`q.${key}`} value={q[key]} onChange={(value) => setQ({ ...q, [key]: value })} />
          ))}
        </div>
        <p className="font-mono text-sm">Roll {result.rollDeg.toFixed(2)}° · Pitch {result.pitchDeg.toFixed(2)}° · Yaw {result.yawDeg.toFixed(2)}°</p>
        <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{result.rotationMatrix.map((row) => row.map((cell) => cell.toFixed(5).padStart(9)).join(" ")).join("\n")}</pre>
        <p className="text-xs text-muted-foreground">Norm {result.norm.toFixed(4)}. Convention matches ROS REP-103 ZYX.</p>
      </div>
      <div className="panel space-y-3 p-5">
        <h2 className="text-2xl">RPY to quaternion</h2>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Roll" value={euler.roll} onChange={(value) => setEuler({ ...euler, roll: value })} />
          <Field label="Pitch" value={euler.pitch} onChange={(value) => setEuler({ ...euler, pitch: value })} />
          <Field label="Yaw" value={euler.yaw} onChange={(value) => setEuler({ ...euler, yaw: value })} />
        </div>
        <p className="font-mono text-sm">x {converted.x.toFixed(5)} · y {converted.y.toFixed(5)} · z {converted.z.toFixed(5)} · w {converted.w.toFixed(5)}</p>
      </div>
    </div>
  );
}

function InertiaTool() {
  const [shape, setShape] = useState<InertiaShape>("box");
  const [mass, setMass] = useState("4.5");
  const [x, setX] = useState("0.42");
  const [y, setY] = useState("0.32");
  const [z, setZ] = useState("0.15");
  const [radius, setRadius] = useState("0.1");
  const [length, setLength] = useState("0.25");
  const result = computeUrdfInertia({ shape, massKg: num(mass), x: num(x), y: num(y), z: num(z), radius: num(radius), length: num(length) });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-2xl">URDF inertia</h2>
      <div className="flex gap-2">
        {(["box", "cylinder", "sphere"] as const).map((item) => (
          <button key={item} type="button" onClick={() => setShape(item)} className={`rounded-full px-3 py-1 text-sm ${shape === item ? "bg-primary text-primary-foreground" : "border border-border"}`}>{item}</button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Mass kg" value={mass} onChange={setMass} />
        {shape === "box" ? (
          <>
            <Field label="X m" value={x} onChange={setX} />
            <Field label="Y m" value={y} onChange={setY} />
            <Field label="Z m" value={z} onChange={setZ} />
          </>
        ) : (
          <>
            <Field label="Radius m" value={radius} onChange={setRadius} />
            {shape === "cylinder" ? <Field label="Length m" value={length} onChange={setLength} /> : null}
          </>
        )}
      </div>
      <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{result.urdfXml}</pre>
    </div>
  );
}

function BandwidthTool() {
  const [mode, setMode] = useState<"camera" | "lidar">("camera");
  const [width, setWidth] = useState("1280");
  const [height, setHeight] = useState("720");
  const [fps, setFps] = useState("30");
  const [points, setPoints] = useState("1310720");
  const result = estimateSensorBandwidth(mode === "camera"
    ? { mode, width: num(width), height: num(height), fps: num(fps), bytesPerPixel: 3 }
    : { mode, lidarPointsPerSec: num(points), bytesPerPoint: 16 });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-2xl">Sensor bandwidth</h2>
      <div className="flex gap-2">
        <button type="button" className={`rounded-full px-3 py-1 text-sm ${mode === "camera" ? "bg-primary text-primary-foreground" : "border border-border"}`} onClick={() => setMode("camera")}>Camera</button>
        <button type="button" className={`rounded-full px-3 py-1 text-sm ${mode === "lidar" ? "bg-primary text-primary-foreground" : "border border-border"}`} onClick={() => setMode("lidar")}>LiDAR</button>
      </div>
      {mode === "camera" ? (
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Width" value={width} onChange={setWidth} />
          <Field label="Height" value={height} onChange={setHeight} />
          <Field label="FPS" value={fps} onChange={setFps} />
        </div>
      ) : (
        <Field label="Points per second" value={points} onChange={setPoints} />
      )}
      <p className="font-mono text-sm">{result.megabitsPerSec.toFixed(1)} Mbit/s · {result.gbPerHour.toFixed(2)} GB/hour uncompressed</p>
    </div>
  );
}

function DiffTool() {
  const [radius, setRadius] = useState("0.05");
  const [track, setTrack] = useState("0.32");
  const [rpm, setRpm] = useState("180");
  const [linear, setLinear] = useState("0.4");
  const [angular, setAngular] = useState("0.3");
  const result = computeDiffDriveKinematics({
    wheelRadiusM: num(radius, 0.05),
    trackWidthM: num(track, 0.32),
    maxWheelRpm: num(rpm, 180),
    targetLinearMs: num(linear),
    targetAngularRadS: num(angular),
  });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-2xl">Differential drive</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Wheel radius m" value={radius} onChange={setRadius} />
        <Field label="Track width m" value={track} onChange={setTrack} />
        <Field label="Max wheel RPM" value={rpm} onChange={setRpm} />
        <Field label="Target linear m/s" value={linear} onChange={setLinear} />
        <Field label="Target yaw rad/s" value={angular} onChange={setAngular} />
      </div>
      <p className="font-mono text-sm">Left {result.leftWheelRpm.toFixed(1)} RPM · Right {result.rightWheelRpm.toFixed(1)} RPM · Saturation {result.wheelSaturationPct.toFixed(0)}%</p>
      <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{result.ros2ControllerYaml}</pre>
    </div>
  );
}

function UavTool() {
  const [mass, setMass] = useState("2.4");
  const [rotors, setRotors] = useState("4");
  const [thrust, setThrust] = useState("1.4");
  const [wh, setWh] = useState("180");
  const [hover, setHover] = useState("280");
  const [avionics, setAvionics] = useState("25");
  const massValue = Number(mass);
  const massInvalid = !Number.isFinite(massValue) || massValue <= 0;
  const result = estimateUavFlight({
    auwKg: massInvalid ? 2.4 : massValue,
    rotorCount: num(rotors, 4),
    maxThrustPerRotorKg: num(thrust, 1.4),
    batteryWh: num(wh, 180),
    hoverPowerW: num(hover, 280),
    avionicsW: num(avionics, 25),
  });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-2xl">UAV thrust and hover</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="All-up kg" value={mass} onChange={setMass} />
        <Field label="Rotors" value={rotors} onChange={setRotors} />
        <Field label="Thrust per rotor kg" value={thrust} onChange={setThrust} />
        <Field label="Battery Wh" value={wh} onChange={setWh} />
        <Field label="Hover power W" value={hover} onChange={setHover} />
        <Field label="Avionics W" value={avionics} onChange={setAvionics} />
      </div>
      {massInvalid ? <p className="text-sm text-brass" role="alert">Enter an all-up mass greater than zero. The readout stays hidden until the mass is valid.</p> : <p className="font-mono text-sm">T/W {result.thrustToWeight.toFixed(2)} · Hover throttle {result.estimatedHoverThrottlePct.toFixed(0)}% · Hover {result.estimatedHoverMinutes.toFixed(1)} min · {result.regime.replaceAll("_", " ")}</p>}
      <p className="text-xs text-muted-foreground">Hover time uses the hover power and avionics fields. Change those when a heavier aircraft draws more power.</p>
    </div>
  );
}

function CostmapTool() {
  const [radius, setRadius] = useState("0.22");
  const [inflation, setInflation] = useState("0.55");
  const [scale, setScale] = useState("3");
  const [resolution, setResolution] = useState("0.05");
  const result = calculateNav2CostmapParams({
    footprintMode: "circular",
    robotRadiusM: num(radius, 0.22),
    lengthM: 0.6,
    widthM: 0.45,
    inflationRadiusM: num(inflation, 0.55),
    costScalingFactor: num(scale, 3),
    resolutionM: num(resolution, 0.05),
  });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-2xl">Nav2 costmap</h2>
      <div className="grid gap-3 md:grid-cols-4">
        <Field label="Robot radius m" value={radius} onChange={setRadius} />
        <Field label="Inflation m" value={inflation} onChange={setInflation} />
        <Field label="Cost scaling" value={scale} onChange={setScale} />
        <Field label="Resolution m" value={resolution} onChange={setResolution} />
      </div>
      <p className="font-mono text-sm">Inflation {result.isInflationValid ? "clears the circumscribed radius" : "is too tight for this footprint"} · padding {result.paddingMarginM.toFixed(3)} m</p>
      <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{result.nav2Yaml}</pre>
    </div>
  );
}

function TfTool() {
  const [preset, setPreset] = useState<TfTreePresetKey>("mobile_amr");
  const result = generateTfTreePreset(preset);
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-2xl">TF tree</h2>
      <select className="h-9 rounded-lg border border-input bg-background px-3 text-sm" value={preset} onChange={(event) => setPreset(event.target.value as TfTreePresetKey)}>
        <option value="mobile_amr">Ground AMR</option>
        <option value="aerial_px4">PX4 aerial</option>
        <option value="manipulator_arm">Manipulator</option>
        <option value="auv_bluerov2">BlueROV2</option>
      </select>
      <p className="text-sm text-muted-foreground">{result.convention}</p>
      <ul className="space-y-2 text-sm">
        {result.edges.map((edge) => (
          <li key={edge.id} className="rounded-xl bg-muted px-3 py-2 font-mono text-xs">{edge.parent} → {edge.child} · {edge.relation}{edge.rateHz ? ` · ${edge.rateHz} Hz` : ""} · {edge.note}</li>
        ))}
      </ul>
      <pre className="whitespace-pre-wrap break-all rounded-xl bg-muted p-3 font-mono text-xs">{result.staticTransformCli}</pre>
    </div>
  );
}

function YamlTool() {
  const [slug, setSlug] = useState("nav2");
  const resource = resources.find((item) => item.slug === slug) || resources[0];
  const yaml = generateWorkbenchCardYaml({
    owner: resource.github_owner || "upstream",
    repo: resource.github_repo || resource.slug,
    title: resource.title,
    domain: resource.primary_domain,
    license: resource.license_spdx || "Not verified",
    distros: (resource.current_ros_distributions || []).join(", "),
    simulators: (resource.simulators || []).join(", "),
    sourceUrl: resource.source_url || "",
  });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-2xl">Card YAML</h2>
      <select className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm" value={slug} onChange={(event) => setSlug(event.target.value)}>
        {resources.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}
      </select>
      <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{yaml}</pre>
    </div>
  );
}

function InspectorTool() {
  const [query, setQuery] = useState("px4");
  const hits = resources.filter((item) => `${item.title} ${item.slug} ${item.github_id || ""}`.toLowerCase().includes(query.toLowerCase())).slice(0, 6);
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-2xl">Stack inspector</h2>
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a stack" />
      {hits.length === 0 ? <p className="text-sm text-muted-foreground">No stack matches.</p> : hits.map((item) => (
        <a key={item.slug} href={`/resources/${item.slug}`} className="block rounded-xl bg-muted px-3 py-3">
          <div className="font-medium">{item.title}</div>
          <div className="font-mono text-xs text-muted-foreground">{item.license_spdx || "Not verified"} · {(item.current_ros_distributions || []).join(", ") || "ROS not applicable"}</div>
        </a>
      ))}
    </div>
  );
}
