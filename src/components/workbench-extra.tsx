"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { Input } from "@/components/ui/input";
import { COMPAT_ROWS, dockerfileFor } from "@/lib/compat";
import { sizeDrive } from "@/lib/drive-size";
import { qosConfig, type Middleware, type QosPreset } from "@/lib/qos";
import { validateUrdf } from "@/lib/urdf-check";

function parseNumber(value: string) {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function ErrorNote({ message }: { message: string }) {
  return <p className="text-sm text-destructive" role="alert">{message}</p>;
}

function CodeBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-4 border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted px-3 py-2">
        <p className="text-sm font-medium">{title}</p>
        <CopyButton text={text} />
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-5 tabular-nums">{text}</pre>
    </div>
  );
}

export function CompatTool({ initialDistro }: { initialDistro?: string | null }) {
  const [distro, setDistro] = useState(initialDistro && COMPAT_ROWS.some((row) => row.id === initialDistro) ? initialDistro : "jazzy");
  const [goal, setGoal] = useState<"sim" | "robot" | "jetson">("robot");
  const row = COMPAT_ROWS.find((item) => item.id === distro) || COMPAT_ROWS[1];
  const output = dockerfileFor(row, goal);

  return (
    <div>
      <p className="text-sm leading-6 text-muted-foreground">
        Pick the target, then the job. Ended releases stay visible and do not generate an install snippet.
      </p>
      <div className="mt-4 overflow-x-auto border border-border">
        <table className="data-table min-w-[760px]">
          <thead>
            <tr>
              <th>Release</th>
              <th>Ubuntu</th>
              <th>Gazebo</th>
              <th>Jetson</th>
              <th>EOL</th>
            </tr>
          </thead>
          <tbody>
            {COMPAT_ROWS.map((item) => (
              <tr key={item.id} className={item.status === "eol" ? "text-destructive" : undefined}>
                <td>
                  <button type="button" className="font-medium hover:underline" onClick={() => setDistro(item.id)}>
                    {item.ros}
                  </button>
                  <div className="text-xs text-muted-foreground">{item.note}</div>
                </td>
                <td className="whitespace-nowrap">{item.ubuntu}</td>
                <td>{item.gazebo}</td>
                <td>{item.jetson}</td>
                <td className="whitespace-nowrap font-mono text-xs">{item.eol}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Target OS / hardware</span>
          <select className="h-9 w-full rounded-full border border-input bg-card px-3" value={distro} onChange={(event) => setDistro(event.target.value)}>
            {COMPAT_ROWS.map((item) => (
              <option key={item.id} value={item.id}>{item.ros} · {item.ubuntu}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Goal</span>
          <select className="h-9 w-full rounded-full border border-input bg-card px-3" value={goal} onChange={(event) => setGoal(event.target.value as typeof goal)}>
            <option value="robot">Robot computer, ROS base</option>
            <option value="sim">Desktop simulation</option>
            <option value="jetson">Jetson companion computer</option>
          </select>
        </label>
      </div>
      <p className="mt-3 text-sm">{row.note}</p>
      {output.error ? <div className="mt-3"><ErrorNote message={output.error} /></div> : null}
      {output.dockerfile ? <CodeBlock title="Dockerfile" text={output.dockerfile} /> : null}
      {output.apt ? <CodeBlock title="apt setup" text={output.apt} /> : null}
    </div>
  );
}

export function UrdfTool() {
  const [source, setSource] = useState("");
  const [ran, setRan] = useState(false);
  const findings = useMemo(() => (ran ? validateUrdf(source) : []), [ran, source]);

  return (
    <div>
      <p className="text-sm leading-6 text-muted-foreground">
        Paste or drop a URDF or Xacro file. The check stays in this browser. Xacro macros are flagged, not expanded.
      </p>
      <label className="mt-4 block text-sm">
        <span className="mb-1 block text-muted-foreground">Robot description</span>
        <textarea
          className="min-h-48 w-full border border-input bg-background p-3 font-mono text-xs"
          value={source}
          onChange={(event) => {
            setSource(event.target.value);
            setRan(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            const file = event.dataTransfer.files[0];
            if (!file) return;
            void file.text().then((text) => {
              setSource(text);
              setRan(false);
            });
          }}
          onDragOver={(event) => event.preventDefault()}
          placeholder="<robot name=&quot;amr&quot;>…"
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="rounded-full border border-black/20 bg-[linear-gradient(180deg,#ffffff_0%,#eef0f2_100%)] px-3 py-1.5 text-sm text-[#111111] shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:border-white/20 dark:bg-card dark:bg-none dark:text-foreground" onClick={() => setRan(true)}>
          Run sanity check
        </button>
        <label className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">
          Drop or choose a file
          <input
            type="file"
            accept=".urdf,.xacro,.xml,text/xml"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              void file.text().then((text) => {
                setSource(text);
                setRan(false);
              });
            }}
          />
        </label>
      </div>
      {ran ? (
        <ul className="mt-4 border border-border">
          {findings.map((finding) => (
            <li key={`${finding.level}-${finding.message}`} className="border-b border-border px-3 py-3 last:border-b-0">
              <p className={`font-mono text-xs ${finding.level === "error" ? "text-destructive" : "text-amber-700 dark:text-amber-400"}`}>
                {finding.level}
              </p>
              <p className="mt-1 text-sm">{finding.message}</p>
              <p className="mt-1 text-sm text-muted-foreground">{finding.fix}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function QosTool() {
  const [middleware, setMiddleware] = useState<Middleware>("cyclonedds");
  const [preset, setPreset] = useState<QosPreset>("wifi");
  const output = qosConfig(middleware, preset);

  return (
    <div>
      <p className="text-sm leading-6 text-muted-foreground">
        Choose the middleware and the link. The generator writes a starting QoS profile and the reason the ROS 2 default fails on a lossy network.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Middleware</span>
          <select className="h-9 w-full rounded-full border border-input bg-card px-3" value={middleware} onChange={(event) => setMiddleware(event.target.value as Middleware)}>
            <option value="cyclonedds">CycloneDDS</option>
            <option value="fastdds">Fast DDS</option>
            <option value="zenoh">rmw_zenoh_cpp</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Preset</span>
          <select className="h-9 w-full rounded-full border border-input bg-card px-3" value={preset} onChange={(event) => setPreset(event.target.value as QosPreset)}>
            <option value="wifi">Wi-Fi robot link</option>
            <option value="lidar">High-rate LiDAR</option>
            <option value="fleet">Multi-robot fleet</option>
          </select>
        </label>
      </div>
      <p className="mt-3 text-sm leading-6">{output.why}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{output.middlewareNote}</p>
      <CodeBlock title="ROS 2 QoS overrides" text={output.rosYaml} />
      <CodeBlock title="Middleware config" text={output.config} />
    </div>
  );
}

export function DriveTool() {
  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [mass, setMass] = useState("40");
  const [radius, setRadius] = useState("0.08");
  const [slope, setSlope] = useState("5");
  const [accel, setAccel] = useState("0.4");
  const [crr, setCrr] = useState("0.02");
  const [ratio, setRatio] = useState("20");
  const [efficiency, setEfficiency] = useState("0.8");
  const [wheels, setWheels] = useState("2");
  const [speed, setSpeed] = useState("0.8");
  const [hours, setHours] = useState("2");
  const [voltage, setVoltage] = useState("24");
  const [friction, setFriction] = useState("0.6");

  const massN = parseNumber(mass);
  const radiusN = parseNumber(radius);
  const slopeN = parseNumber(slope);
  const accelN = parseNumber(accel);
  const crrN = parseNumber(crr);
  const ratioN = parseNumber(ratio);
  const efficiencyN = parseNumber(efficiency);
  const wheelsN = parseNumber(wheels);
  const speedN = parseNumber(speed);
  const hoursN = parseNumber(hours);
  const voltageN = parseNumber(voltage);
  const frictionN = parseNumber(friction);

  const invalid =
    [massN, radiusN, slopeN, accelN, crrN, ratioN, efficiencyN, wheelsN, speedN, hoursN, voltageN, frictionN].some((value) => value == null) ||
    (massN ?? 0) <= 0 ||
    (radiusN ?? 0) <= 0 ||
    (ratioN ?? 0) <= 0 ||
    (efficiencyN ?? 0) <= 0 ||
    (efficiencyN ?? 0) > 1 ||
    (wheelsN ?? 0) < 1 ||
    (hoursN ?? 0) <= 0 ||
    (voltageN ?? 0) <= 0 ||
    (frictionN ?? 0) <= 0;

  const result = !invalid
    ? sizeDrive({
        massKg: units === "metric" ? massN! : massN! * 0.45359237,
        wheelRadiusM: units === "metric" ? radiusN! : radiusN! * 0.0254,
        slopeDeg: slopeN!,
        accelMps2: units === "metric" ? accelN! : accelN! * 0.3048,
        rollingResistance: crrN!,
        gearRatio: ratioN!,
        efficiency: efficiencyN!,
        wheelCount: wheelsN!,
        speedMps: units === "metric" ? speedN! : speedN! * 0.44704,
        hours: hoursN!,
        voltage: voltageN!,
        dod: 0.85,
        friction: frictionN!,
      })
    : null;

  function switchUnits(next: "metric" | "imperial") {
    if (next === units) return;
    const toImperial = next === "imperial";
    const convert = (value: string, factor: number) => {
      const parsed = parseNumber(value);
      if (parsed == null) return value;
      const nextValue = toImperial ? parsed * factor : parsed / factor;
      return String(Number(nextValue.toFixed(4)));
    };
    setMass(convert(mass, 2.2046226218));
    setRadius(convert(radius, 39.37007874));
    setAccel(convert(accel, 3.280839895));
    setSpeed(convert(speed, 2.2369362921));
    setUnits(next);
  }

  const massLabel = units === "metric" ? "Mass (kg)" : "Mass (lb)";
  const radiusLabel = units === "metric" ? "Wheel radius (m)" : "Wheel radius (in)";
  const accelLabel = units === "metric" ? "Acceleration (m/s²)" : "Acceleration (ft/s²)";
  const speedLabel = units === "metric" ? "Cruise speed (m/s)" : "Cruise speed (mph)";

  return (
    <div>
      <p className="text-sm leading-6 text-muted-foreground">
        First-principles sizing for a wheeled drive. Battery capacity uses 85% depth of discharge. Invalid inputs hide the result.
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" className={`rounded-full border px-3 py-1.5 text-sm ${units === "metric" ? "border-primary bg-muted" : "border-border bg-card"}`} onClick={() => switchUnits("metric")}>Metric</button>
        <button type="button" className={`rounded-full border px-3 py-1.5 text-sm ${units === "imperial" ? "border-primary bg-muted" : "border-border bg-card"}`} onClick={() => switchUnits("imperial")}>Imperial</button>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <Field label={massLabel} value={mass} onChange={setMass} />
        <Field label={radiusLabel} value={radius} onChange={setRadius} />
        <Field label="Slope (deg)" value={slope} onChange={setSlope} />
        <Field label={accelLabel} value={accel} onChange={setAccel} />
        <Field label="Rolling resistance Crr" value={crr} onChange={setCrr} />
        <Field label="Gear ratio" value={ratio} onChange={setRatio} />
        <Field label="Gearbox efficiency (0–1)" value={efficiency} onChange={setEfficiency} />
        <Field label="Driven wheels" value={wheels} onChange={setWheels} />
        <Field label={speedLabel} value={speed} onChange={setSpeed} />
        <Field label="Runtime (h)" value={hours} onChange={setHours} />
        <Field label="Pack voltage (V)" value={voltage} onChange={setVoltage} />
        <Field label="Traction coefficient" value={friction} onChange={setFriction} />
      </div>
      {invalid ? <div className="mt-4"><ErrorNote message="Enter positive mass, radius, gear ratio, wheel count, runtime, voltage, and traction. Efficiency must be between 0 and 1." /></div> : null}
      {result ? (
        <div className="mt-4 overflow-x-auto border border-border">
          <table className="data-table">
            <tbody>
              <tr><th>Rolling force</th><td className="font-mono tabular-nums">{result.forceRoll.toFixed(1)} N</td></tr>
              <tr><th>Grade force</th><td className="font-mono tabular-nums">{result.forceGrade.toFixed(1)} N</td></tr>
              <tr><th>Acceleration force</th><td className="font-mono tabular-nums">{result.forceAccel.toFixed(1)} N</td></tr>
              <tr><th>Total tractive force</th><td className="font-mono tabular-nums">{result.force.toFixed(1)} N</td></tr>
              <tr><th>Traction limit</th><td className="font-mono tabular-nums">{result.tractionLimit.toFixed(1)} N · {result.tractionOk ? "within limit" : "exceeds limit"}</td></tr>
              <tr><th>Wheel torque</th><td className="font-mono tabular-nums">{result.wheelTorque.toFixed(2)} N·m</td></tr>
              <tr><th>Motor torque</th><td className="font-mono tabular-nums">{result.motorTorque.toFixed(2)} N·m</td></tr>
              <tr><th>Motor speed</th><td className="font-mono tabular-nums">{result.motorRpm.toFixed(0)} rpm</td></tr>
              <tr><th>Electrical power</th><td className="font-mono tabular-nums">{result.electricalPowerW.toFixed(0)} W</td></tr>
              <tr><th>Pack energy</th><td className="font-mono tabular-nums">{result.energyWh.toFixed(0)} Wh · {result.capacityAh.toFixed(1)} Ah</td></tr>
            </tbody>
          </table>
        </div>
      ) : null}
      <div className="mt-4 text-sm leading-6 text-muted-foreground">
        <p>F_roll = Crr · m · g · cos(θ)</p>
        <p>F_grade = m · g · sin(θ)</p>
        <p>F_accel = m · a</p>
        <p>T_wheel = (F_roll + F_grade + F_accel) · r / n</p>
        <p>T_motor = T_wheel / (gear ratio · efficiency)</p>
        <p>E_pack = P_electrical · hours / 0.85</p>
        <p className="mt-2">Assumptions: flat contact patch, equal load on each driven wheel, no aerodynamic drag, constant cruise power, and a usable capacity of 85% of the pack.</p>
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
