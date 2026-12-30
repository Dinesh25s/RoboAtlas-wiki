"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { PidTuner } from "@/components/pid-tuner";
import { CompatTool, DriveTool, QosTool, UrdfTool } from "@/components/workbench-extra";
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
  nedEnuWorldQuaternion,
  px4ToRosOrientation,
  quaternionToEuler,
  type InertiaShape,
  type TfTreePresetKey,
} from "@/lib/robotics-math";

const TOOLS = [
  ["compat", "ROS matrix"],
  ["urdf", "URDF check"],
  ["qos", "DDS / QoS"],
  ["drive", "Drive sizing"],
  ["quaternion", "Pose"],
  ["inertia", "Inertia"],
  ["bandwidth", "Bandwidth"],
  ["diffdrive", "Diff drive"],
  ["uav", "UAV thrust"],
  ["costmap", "Costmap"],
  ["tftree", "TF tree"],
  ["yaml", "Card YAML"],
  ["inspector", "Stack inspector"],
  ["pid", "PID tuner"],
] as const;

type ToolId = (typeof TOOLS)[number][0];

function parseNumber(value: string) {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function ErrorNote({ message }: { message: string }) {
  return <p className="text-sm text-destructive" role="alert">{message}</p>;
}

export function WorkbenchClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initial = (params.get("tool") as ToolId) || "compat";
  const tool = TOOLS.some(([id]) => id === initial) ? initial : "compat";
  const preset = params.get("preset");
  const distro = params.get("distro");

  function select(id: ToolId) {
    const search = new URLSearchParams();
    search.set("tool", id);
    if (id === "quaternion" && preset === "ned-enu") search.set("preset", "ned-enu");
    if (id === "compat" && distro) search.set("distro", distro);
    router.replace(`${pathname}?${search.toString()}`, { scroll: false });
  }

  return (
    <div className="shell py-8">
      <p className="text-xs font-medium text-muted-foreground">Tools · 100% local · no login · zero upload</p>
      <h1 className="mt-1 text-[2rem] leading-tight">Tools</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Compatibility, URDF checks, QoS configs, drive sizing, pose, inertia, PID, and the rest of the local instruments stay in this browser. Invalid inputs hide the result. Files never leave the machine.</p>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <Link href="/lab" className="text-primary hover:underline">Open Lab recipes</Link>
        <Link href="/labs/ground" className="text-primary hover:underline">Open the 3D bays for ground, air, water, space, and humanoids</Link>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {TOOLS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => select(id)}
            className={`rounded-full border px-3 py-1.5 text-sm ${tool === id ? "border-[#1b49ed] bg-[linear-gradient(180deg,#a9d2ff_0%,#4a9bff_55%,#1b49ed_100%)] font-medium text-white" : "border-black/15 bg-card text-muted-foreground hover:text-foreground dark:border-white/15"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {tool === "compat" ? <CompatTool initialDistro={distro} /> : null}
        {tool === "urdf" ? <UrdfTool /> : null}
        {tool === "qos" ? <QosTool /> : null}
        {tool === "drive" ? <DriveTool /> : null}
        {tool === "quaternion" ? <PoseTool preset={preset} /> : null}
        {tool === "inertia" ? <InertiaTool /> : null}
        {tool === "bandwidth" ? <BandwidthTool /> : null}
        {tool === "diffdrive" ? <DiffTool /> : null}
        {tool === "uav" ? <UavTool /> : null}
        {tool === "costmap" ? <CostmapTool /> : null}
        {tool === "tftree" ? <TfTool /> : null}
        {tool === "yaml" ? <YamlTool /> : null}
        {tool === "inspector" ? <InspectorTool /> : null}
        {tool === "pid" ? <PidTuner /> : null}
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

function PoseTool({ preset }: { preset: string | null }) {
  const [q, setQ] = useState({ x: "0", y: "0", z: "0.707107", w: "0.707107" });
  const parsed = {
    x: parseNumber(q.x),
    y: parseNumber(q.y),
    z: parseNumber(q.z),
    w: parseNumber(q.w),
  };
  const incomplete = Object.values(parsed).some((value) => value === null);
  const quaternion = incomplete ? null : { x: parsed.x!, y: parsed.y!, z: parsed.z!, w: parsed.w! };
  const norm = quaternion ? Math.hypot(quaternion.x, quaternion.y, quaternion.z, quaternion.w) : 0;
  const result = quaternion && norm >= 1e-12 ? quaternionToEuler(quaternion) : null;
  const [euler, setEuler] = useState({ roll: "0", pitch: "0", yaw: "90" });
  const eulerParsed = {
    roll: parseNumber(euler.roll),
    pitch: parseNumber(euler.pitch),
    yaw: parseNumber(euler.yaw),
  };
  const eulerInvalid = Object.values(eulerParsed).some((value) => value === null);
  const converted = eulerInvalid ? null : eulerDegToQuaternion(eulerParsed.roll!, eulerParsed.pitch!, eulerParsed.yaw!);
  const sampleNed = { x: 0, y: 0, z: 0, w: 1 };
  const worldOnly = nedEnuWorldQuaternion();
  const rosFromPx4 = px4ToRosOrientation(sampleNed);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {preset === "ned-enu" ? (
        <div className="panel space-y-3 p-5 lg:col-span-2">
          <h2 className="text-lg">PX4 NED to ROS ENU</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            PX4 attitude is FRD in NED. ROS wants FLU in ENU. PX4&apos;s frame_transforms library applies the same world quaternion both ways: roll 180°, pitch 0°, yaw 90°. A full vehicle conversion also rotates the body by 180° about X. Source: PX4 ROS 2 user guide and px4_ros_com frame_transforms.
          </p>
          <p className="font-mono text-sm">World NED↔ENU q · x {worldOnly.x.toFixed(5)} · y {worldOnly.y.toFixed(5)} · z {worldOnly.z.toFixed(5)} · w {worldOnly.w.toFixed(5)}</p>
          <p className="font-mono text-sm">Identity PX4 attitude to ROS · x {rosFromPx4.x.toFixed(5)} · y {rosFromPx4.y.toFixed(5)} · z {rosFromPx4.z.toFixed(5)} · w {rosFromPx4.w.toFixed(5)}</p>
        </div>
      ) : null}
      <div className="panel space-y-3 p-5">
        <h2 className="text-lg">Quaternion to RPY</h2>
        <div className="grid grid-cols-2 gap-3">
          {(["x", "y", "z", "w"] as const).map((key) => (
            <Field key={key} label={`q.${key}`} value={q[key]} onChange={(value) => setQ({ ...q, [key]: value })} />
          ))}
        </div>
        {incomplete ? <ErrorNote message="Each quaternion component must be a finite number." /> : null}
        {!incomplete && norm < 1e-12 ? <ErrorNote message="A zero quaternion is not a pose. The identity readout stays hidden." /> : null}
        {result ? (
          <>
            <p className="font-mono text-sm">Roll {result.rollDeg.toFixed(2)}° · Pitch {result.pitchDeg.toFixed(2)}° · Yaw {result.yawDeg.toFixed(2)}°</p>
            <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{result.rotationMatrix.map((row) => row.map((cell) => cell.toFixed(5).padStart(9)).join(" ")).join("\n")}</pre>
            <p className="text-xs text-muted-foreground">Norm {result.norm.toFixed(4)}. Convention matches ROS REP-103 ZYX.</p>
          </>
        ) : null}
      </div>
      <div className="panel space-y-3 p-5">
        <h2 className="text-lg">RPY to quaternion</h2>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Roll" value={euler.roll} onChange={(value) => setEuler({ ...euler, roll: value })} />
          <Field label="Pitch" value={euler.pitch} onChange={(value) => setEuler({ ...euler, pitch: value })} />
          <Field label="Yaw" value={euler.yaw} onChange={(value) => setEuler({ ...euler, yaw: value })} />
        </div>
        {eulerInvalid ? <ErrorNote message="Roll, pitch, and yaw must be finite numbers." /> : null}
        {converted ? <p className="font-mono text-sm">x {converted.x.toFixed(5)} · y {converted.y.toFixed(5)} · z {converted.z.toFixed(5)} · w {converted.w.toFixed(5)}</p> : null}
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
  const massValue = parseNumber(mass);
  const dims = shape === "box"
    ? [parseNumber(x), parseNumber(y), parseNumber(z)]
    : shape === "cylinder"
      ? [parseNumber(radius), parseNumber(length)]
      : [parseNumber(radius)];
  const invalid = massValue === null || massValue <= 0 || dims.some((value) => value === null || value <= 0);
  const result = invalid ? null : computeUrdfInertia({
    shape,
    massKg: massValue,
    x: parseNumber(x) || 0,
    y: parseNumber(y) || 0,
    z: parseNumber(z) || 0,
    radius: parseNumber(radius) || 0,
    length: parseNumber(length) || 0,
  });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-lg">URDF inertia</h2>
      <div className="flex gap-2">
        {(["box", "cylinder", "sphere"] as const).map((item) => (
          <button key={item} type="button" onClick={() => setShape(item)} className={`rounded-full border px-3 py-1 text-sm ${shape === item ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}>{item}</button>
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
      {invalid ? <ErrorNote message="Mass and every dimension must be greater than zero. A zero-mass URDF is not shown." /> : null}
      {result ? <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{result.urdfXml}</pre> : null}
    </div>
  );
}

function BandwidthTool() {
  const [mode, setMode] = useState<"camera" | "lidar">("camera");
  const [width, setWidth] = useState("1280");
  const [height, setHeight] = useState("720");
  const [fps, setFps] = useState("30");
  const [points, setPoints] = useState("1310720");
  const cameraInvalid = [parseNumber(width), parseNumber(height), parseNumber(fps)].some((value) => value === null || value <= 0);
  const lidarInvalid = parseNumber(points) === null || (parseNumber(points) || 0) <= 0;
  const invalid = mode === "camera" ? cameraInvalid : lidarInvalid;
  const result = invalid ? null : estimateSensorBandwidth(mode === "camera"
    ? { mode, width: parseNumber(width)!, height: parseNumber(height)!, fps: parseNumber(fps)!, bytesPerPixel: 3 }
    : { mode, lidarPointsPerSec: parseNumber(points)!, bytesPerPoint: 16 });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-lg">Sensor bandwidth</h2>
      <div className="flex gap-2">
        <button type="button" className={`rounded-full border px-3 py-1 text-sm ${mode === "camera" ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`} onClick={() => setMode("camera")}>Camera</button>
        <button type="button" className={`rounded-full border px-3 py-1 text-sm ${mode === "lidar" ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`} onClick={() => setMode("lidar")}>LiDAR</button>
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
      {invalid ? <ErrorNote message="Width, height, frame rate, and point rate must be greater than zero." /> : null}
      {result ? <p className="font-mono text-sm">{result.megabitsPerSec.toFixed(1)} Mbit/s · {result.gbPerHour.toFixed(2)} GB/hour uncompressed</p> : null}
    </div>
  );
}

function DiffTool() {
  const [radius, setRadius] = useState("0.05");
  const [track, setTrack] = useState("0.32");
  const [rpm, setRpm] = useState("180");
  const [linear, setLinear] = useState("0.4");
  const [angular, setAngular] = useState("0.3");
  const values = {
    radius: parseNumber(radius),
    track: parseNumber(track),
    rpm: parseNumber(rpm),
    linear: parseNumber(linear),
    angular: parseNumber(angular),
  };
  const invalid = values.radius === null || values.radius <= 0 || values.track === null || values.track <= 0 || values.rpm === null || values.rpm <= 0 || values.linear === null || values.angular === null;
  const result = invalid ? null : computeDiffDriveKinematics({
    wheelRadiusM: values.radius!,
    trackWidthM: values.track!,
    maxWheelRpm: values.rpm!,
    targetLinearMs: values.linear!,
    targetAngularRadS: values.angular!,
  });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-lg">Differential drive</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Wheel radius m" value={radius} onChange={setRadius} />
        <Field label="Track width m" value={track} onChange={setTrack} />
        <Field label="Max wheel RPM" value={rpm} onChange={setRpm} />
        <Field label="Target linear m/s" value={linear} onChange={setLinear} />
        <Field label="Target yaw rad/s" value={angular} onChange={setAngular} />
      </div>
      {invalid ? <ErrorNote message="Wheel radius, track width, and motor limit must be greater than zero. Linear and yaw targets must be finite numbers." /> : null}
      {result ? (
        <>
          <p className="font-mono text-sm">Left {result.leftWheelRpm.toFixed(1)} RPM · Right {result.rightWheelRpm.toFixed(1)} RPM · Saturation {result.wheelSaturationPct.toFixed(0)}%</p>
          {result.wheelSaturationPct > 100 ? <p className="text-sm text-brass">The commanded wheel speed exceeds the motor limit.</p> : null}
          <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{result.ros2ControllerYaml}</pre>
        </>
      ) : null}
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
  const values = {
    mass: parseNumber(mass),
    rotors: parseNumber(rotors),
    thrust: parseNumber(thrust),
    wh: parseNumber(wh),
    hover: parseNumber(hover),
    avionics: parseNumber(avionics),
  };
  const invalid = values.mass === null || values.mass <= 0
    || values.rotors === null || values.rotors < 1
    || values.thrust === null || values.thrust <= 0
    || values.wh === null || values.wh <= 0
    || values.hover === null || values.hover <= 0
    || values.avionics === null || values.avionics < 0;
  const result = invalid ? null : estimateUavFlight({
    auwKg: values.mass!,
    rotorCount: values.rotors!,
    maxThrustPerRotorKg: values.thrust!,
    batteryWh: values.wh!,
    hoverPowerW: values.hover!,
    avionicsW: values.avionics!,
  });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-lg">UAV thrust and hover</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="All-up kg" value={mass} onChange={setMass} />
        <Field label="Rotors" value={rotors} onChange={setRotors} />
        <Field label="Thrust per rotor kg" value={thrust} onChange={setThrust} />
        <Field label="Battery Wh" value={wh} onChange={setWh} />
        <Field label="Hover power W" value={hover} onChange={setHover} />
        <Field label="Avionics W" value={avionics} onChange={setAvionics} />
      </div>
      {invalid ? <ErrorNote message="Mass, rotor count, thrust, battery, and hover power must be greater than zero. Avionics power cannot be negative." /> : null}
      {result ? <p className="font-mono text-sm">T/W {result.thrustToWeight.toFixed(2)} · Hover throttle {result.estimatedHoverThrottlePct.toFixed(0)}% · Hover {result.estimatedHoverMinutes.toFixed(1)} min · {result.regime.replaceAll("_", " ")}</p> : null}
      {result && result.thrustToWeight < 1.6 ? <p className="text-sm text-brass">Thrust-to-weight below 1.6 is underpowered for gusts.</p> : null}
      <p className="text-xs text-muted-foreground">Hover time uses the hover power and avionics fields. These are planning numbers, not a flight log.</p>
    </div>
  );
}

function CostmapTool() {
  const [radius, setRadius] = useState("0.22");
  const [inflation, setInflation] = useState("0.55");
  const [scale, setScale] = useState("3");
  const [resolution, setResolution] = useState("0.05");
  const values = {
    radius: parseNumber(radius),
    inflation: parseNumber(inflation),
    scale: parseNumber(scale),
    resolution: parseNumber(resolution),
  };
  const invalid = Object.values(values).some((value) => value === null || value <= 0);
  const result = invalid ? null : calculateNav2CostmapParams({
    footprintMode: "circular",
    robotRadiusM: values.radius!,
    lengthM: 0.6,
    widthM: 0.45,
    inflationRadiusM: values.inflation!,
    costScalingFactor: values.scale!,
    resolutionM: values.resolution!,
  });
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-lg">Nav2 costmap</h2>
      <div className="grid gap-3 md:grid-cols-4">
        <Field label="Robot radius m" value={radius} onChange={setRadius} />
        <Field label="Inflation m" value={inflation} onChange={setInflation} />
        <Field label="Cost scaling" value={scale} onChange={setScale} />
        <Field label="Resolution m" value={resolution} onChange={setResolution} />
      </div>
      {invalid ? <ErrorNote message="Robot radius, inflation, cost scaling, and resolution must be greater than zero." /> : null}
      {result ? (
        <>
          <p className="font-mono text-sm">Inflation {result.isInflationValid ? "clears the circumscribed radius" : "is too tight for this footprint"} · padding {result.paddingMarginM.toFixed(3)} m</p>
          <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{result.nav2Yaml}</pre>
        </>
      ) : null}
    </div>
  );
}

function TfTool() {
  const [preset, setPreset] = useState<TfTreePresetKey>("mobile_amr");
  const result = generateTfTreePreset(preset);
  return (
    <div className="panel space-y-3 p-5">
      <h2 className="text-lg">TF tree</h2>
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
      <h2 className="text-lg">Card YAML</h2>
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
      <h2 className="text-lg">Stack inspector</h2>
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a stack" />
      {query.trim() === "" ? <p className="text-sm text-muted-foreground">Type a stack name to inspect license and ROS support.</p> : null}
      {query.trim() !== "" && hits.length === 0 ? <p className="text-sm text-muted-foreground">No stack matches.</p> : hits.map((item) => (
        <a key={item.slug} href={`/resources/${item.slug}`} className="block rounded-xl bg-muted px-3 py-3">
          <div className="font-medium">{item.title}</div>
          <div className="font-mono text-xs text-muted-foreground">{item.license_spdx || "Not verified"} · {(item.current_ros_distributions || []).join(", ") || "ROS not applicable"}</div>
        </a>
      ))}
    </div>
  );
}
