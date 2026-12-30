"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ARDUINO_SKETCHES,
  ASSEMBLE_STEPS,
  BOARD_PINS,
  BOM_PRESETS,
  CODE_PRESETS,
  LAB_PARTS,
  LESSONS,
  MACHINES,
  PLATFORMS,
  PWM_PINS,
  QUICKSTARTS,
  QUIZ,
  ROADMAP,
  WIRE_MISSIONS,
  partsFor,
  type MachineId,
} from "@/lib/lab-data";
import { labRecipes } from "@/lib/lab";
import type { StagePose } from "@/components/lab-stage";

const LabStage = dynamic(() => import("@/components/lab-stage").then((mod) => mod.LabStage), {
  ssr: false,
  loading: () => <div className="flex h-[340px] items-center justify-center rounded-2xl border border-border bg-muted text-sm text-muted-foreground sm:h-[480px]">Loading the 3D stage…</div>,
});

const MODES = [
  ["explore", "Explore", "Move joints, drive, and inspect parts"],
  ["assemble", "Assemble", "Add one rover part at a time"],
  ["wire", "Wire it", "Connect pins, then run the mission"],
  ["code", "Code it", "Run a script on the 3D rover"],
  ["sensors", "Sensors", "Distance, servo PWM, and battery"],
  ["schem", "Schematics", "Read a diagram and drive the arm"],
  ["calc", "Calculators", "Live answers from the sliders"],
  ["parts", "Parts", "Flip a card and show it in 3D"],
  ["find", "Find the part", "Click the named part"],
  ["quiz", "Quiz", "Twelve questions with explanations"],
  ["compare", "Compare", "Motors, sensors, and boards"],
] as const;

type Mode = (typeof MODES)[number][0];

const HOW: Record<Mode, [string, string, string]> = {
  explore: ["Pick a machine above the stage", "Drag a slider or hold a drive key", "Click a part to read its card"],
  assemble: ["Press Next to add one part", "Watch the rover grow", "Jump from the step list or show the finished robot"],
  wire: ["Pick a mission", "Click a part pin, then a board pin", "Press Run to test it"],
  code: ["Pick a preset or type a script", "Press Run and watch the rover", "Copy the Arduino sketch for a real board"],
  sensors: ["Pick distance, servo, or battery", "Drag the slider", "Read the live result"],
  schem: ["Pick a diagram", "Hover or click a block", "Use the controls under the diagram"],
  calc: ["Pick a calculator", "Drag the sliders", "Read the answer live"],
  parts: ["Filter by machine", "Flip a card", "Press Show in 3D"],
  find: ["Read the part name", "Click it on the 3D machine", "Use Hint or Skip if you need to"],
  quiz: ["Read the question", "Pick an answer", "Read the explanation, then continue"],
  compare: ["Pick motors, sensors, or boards", "Tap the column you need", "See the matching part in 3D"],
};

const STORE = "roboatlas_lab_progress";

type Progress = { assemble: number; quiz: number; lessons: string[] };

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return { assemble: 0, quiz: 0, lessons: [] };
    return { assemble: 0, quiz: 0, lessons: [], ...JSON.parse(raw) };
  } catch {
    return { assemble: 0, quiz: 0, lessons: [] };
  }
}

export function LabApp() {
  const [mode, setMode] = useState<Mode>("explore");
  const [machine, setMachine] = useState<MachineId>("rover");
  const [view, setView] = useState<"three" | "front" | "side" | "top">("three");
  const [autoRotate, setAutoRotate] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [joints, setJoints] = useState<Record<string, number>>({ base: 90, shoulder: 75, elbow: 120, wrist: 100, grip: 40, j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90 });
  const [drive, setDrive] = useState(0);
  const [turn, setTurn] = useState(0);
  const [gait, setGait] = useState("Stand");
  const [gaitSpeed, setGaitSpeed] = useState(1);
  const [height, setHeight] = useState(0.5);
  const [throttle, setThrottle] = useState(0);
  const [armed, setArmed] = useState(false);
  const [blinkDelay, setBlinkDelay] = useState(500);
  const [blink, setBlink] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [labels, setLabels] = useState(false);
  const [assemble, setAssemble] = useState(0);
  const [progress, setProgress] = useState<Progress>({ assemble: 0, quiz: 0, lessons: [] });

  useEffect(() => {
    setProgress(loadProgress());
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify({ ...progress, assemble }));
  }, [progress, assemble]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "w" || event.key === "W") setDrive(1);
      if (event.key === "s" || event.key === "S") setDrive(-1);
      if (event.key === "a" || event.key === "A") setTurn(1);
      if (event.key === "d" || event.key === "D") setTurn(-1);
    };
    const off = () => {
      setDrive(0);
      setTurn(0);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", off);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", off);
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setBlink((value) => value + 1), blinkDelay);
    return () => window.clearInterval(id);
  }, [blinkDelay]);

  const shown = mode === "assemble" ? ASSEMBLE_STEPS.slice(0, assemble).map((step) => step.part) : null;
  const pose: StagePose = { joints, drive, turn, gait, gaitSpeed, height, throttle, armed, blink, exploded, labels, highlight, selected, shown };
  const part = LAB_PARTS.find((item) => item.id === selected) || null;

  function selectPart(id: string) {
    setSelected(id);
    const found = LAB_PARTS.find((item) => item.id === id);
    if (found) setMachine(found.machine);
  }

  function jump(next: string) {
    if (next === "recipes") {
      document.getElementById("recipes")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      return;
    }
    if (next === "vla" || next === "sim") {
      document.getElementById(next)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      return;
    }
    setMode(next as Mode);
    document.getElementById("lab-stage")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <div>
      <div id="lab-stage" className="grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)_280px]">
        <nav className="float-card max-h-[640px] overflow-y-auto p-2" aria-label="Pick a mode">
          <p className="px-2 py-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Pick a mode</p>
          {MODES.map(([id, label, detail], index) => (
            <button key={id} type="button" onClick={() => setMode(id)} className={`mb-1 block w-full rounded-xl px-3 py-2 text-left ${mode === id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
              <span className="font-mono text-[11px] opacity-70">{index + 1}</span>
              <span className="mt-0.5 block text-sm font-medium">{label}</span>
              <span className="block text-xs opacity-80">{detail}</span>
            </button>
          ))}
        </nav>

        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            {MACHINES.map((item) => (
              <button key={item.id} type="button" onClick={() => { setMachine(item.id); setSelected(null); setHighlight(null); }} className={`rounded-full border px-3 py-1.5 text-sm ${machine === item.id ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}>
                {item.label}
              </button>
            ))}
          </div>
          <LabStage machine={machine} pose={pose} view={view} autoRotate={autoRotate && !reduced} onSelect={selectPart} />
          <div className="mt-3 flex flex-wrap gap-2">
            {([["three", "3/4"], ["front", "Front"], ["side", "Side"], ["top", "Top"]] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setView(id)} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">{label}</button>
            ))}
            <button type="button" onClick={() => setAutoRotate((value) => !value)} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">{autoRotate ? "Stop rotate" : "Auto-rotate"}</button>
            <button type="button" onClick={() => setExploded((value) => !value)} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">{exploded ? "Assemble view" : "Exploded view"}</button>
            <button type="button" onClick={() => setLabels((value) => !value)} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">{labels ? "Hide labels" : "Labels"}</button>
            <button type="button" onClick={() => { setView("three"); setExploded(false); setLabels(false); setAutoRotate(false); setJoints({ base: 90, shoulder: 75, elbow: 120, wrist: 100, grip: 40, j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90 }); }} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">Reset</button>
          </div>
        </div>

        <aside className="float-card h-fit p-4">
          <p className="font-mono text-xs text-muted-foreground">Mode {MODES.findIndex((item) => item[0] === mode) + 1}</p>
          <h2 className="mt-1 text-xl">{MODES.find((item) => item[0] === mode)?.[1]}</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-4 text-sm text-muted-foreground">
            {HOW[mode].map((step) => <li key={step}>{step}</li>)}
          </ol>
          <div className="mt-4">
            <ModePanel
              mode={mode}
              machine={machine}
              joints={joints}
              setJoints={setJoints}
              setDrive={setDrive}
              setTurn={setTurn}
              gait={gait}
              setGait={setGait}
              gaitSpeed={gaitSpeed}
              setGaitSpeed={setGaitSpeed}
              height={height}
              setHeight={setHeight}
              throttle={throttle}
              setThrottle={setThrottle}
              armed={armed}
              setArmed={setArmed}
              blinkDelay={blinkDelay}
              setBlinkDelay={setBlinkDelay}
              assemble={assemble}
              setAssemble={setAssemble}
              setMachine={setMachine}
              setSelected={selectPart}
              setHighlight={setHighlight}
              setMode={setMode}
              progress={progress}
              setProgress={setProgress}
            />
          </div>
          {part ? (
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-sm font-medium">{part.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{part.fn}</p>
              <p className="mt-1 text-xs text-muted-foreground">{part.spec}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => setView("front")}>Zoom in</button>
                <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => setMode("parts")}>Open in Parts</button>
              </div>
              {part.stack ? <Link href={`/resources/${part.stack}`} className="mt-2 inline-block text-sm text-primary hover:underline">Open the catalog record</Link> : null}
            </div>
          ) : null}
        </aside>
      </div>

      <ControlLabs setJoints={setJoints} reduced={reduced} />
      <BuildLabs />
      <Learning jump={jump} progress={progress} setProgress={setProgress} />
    </div>
  );
}

function ModePanel(props: {
  mode: Mode;
  machine: MachineId;
  joints: Record<string, number>;
  setJoints: (value: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)) => void;
  setDrive: (value: number) => void;
  setTurn: (value: number) => void;
  gait: string;
  setGait: (value: string) => void;
  gaitSpeed: number;
  setGaitSpeed: (value: number) => void;
  height: number;
  setHeight: (value: number) => void;
  throttle: number;
  setThrottle: (value: number) => void;
  armed: boolean;
  setArmed: (value: boolean) => void;
  blinkDelay: number;
  setBlinkDelay: (value: number) => void;
  assemble: number;
  setAssemble: (value: number | ((current: number) => number)) => void;
  setMachine: (value: MachineId) => void;
  setSelected: (value: string) => void;
  setHighlight: (value: string | null) => void;
  setMode: (value: Mode) => void;
  progress: Progress;
  setProgress: (value: Progress | ((current: Progress) => Progress)) => void;
}) {
  const { mode } = props;
  if (mode === "explore") return <ExplorePanel {...props} />;
  if (mode === "assemble") return <AssemblePanel {...props} />;
  if (mode === "wire") return <WirePanel {...props} />;
  if (mode === "code") return <CodePanel {...props} />;
  if (mode === "sensors") return <SensorsPanel />;
  if (mode === "schem") return <SchemPanel setJoints={props.setJoints} setMachine={props.setMachine} />;
  if (mode === "calc") return <CalcPanel />;
  if (mode === "parts") return <PartsPanel setMachine={props.setMachine} setSelected={props.setSelected} />;
  if (mode === "find") return <FindPanel setMachine={props.setMachine} setHighlight={props.setHighlight} />;
  if (mode === "quiz") return <QuizPanel progress={props.progress} setProgress={props.setProgress} />;
  return <ComparePanel setHighlight={props.setHighlight} setMachine={props.setMachine} />;
}

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <label className="mt-2 block text-sm">
      <span className="flex justify-between"><span>{label}</span><span className="font-mono text-xs">{Math.round(value)}</span></span>
      <input className="w-full" type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function ExplorePanel(props: Parameters<typeof ModePanel>[0]) {
  const set = (key: string, value: number) => props.setJoints((current) => ({ ...current, [key]: value }));
  return (
    <div>
      {props.machine === "rover" ? (
        <>
          <Slider label="Base" value={props.joints.base} min={0} max={180} onChange={(value) => set("base", value)} />
          <Slider label="Shoulder" value={props.joints.shoulder} min={0} max={180} onChange={(value) => set("shoulder", value)} />
          <Slider label="Elbow" value={props.joints.elbow} min={0} max={180} onChange={(value) => set("elbow", value)} />
          <Slider label="Wrist" value={props.joints.wrist} min={0} max={180} onChange={(value) => set("wrist", value)} />
          <Slider label="Gripper" value={props.joints.grip} min={0} max={100} onChange={(value) => set("grip", value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => props.setJoints((c) => ({ ...c, base: 90, shoulder: 75, elbow: 120, wrist: 100, grip: 40 }))}>Home</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => props.setJoints((c) => ({ ...c, base: 90, shoulder: 40, elbow: 140, wrist: 80, grip: 20 }))}>Reach</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => props.setJoints((c) => ({ ...c, base: 90, shoulder: 160, elbow: 40, wrist: 90, grip: 40 }))}>Point up</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => props.setJoints((c) => ({ ...c, base: 90, shoulder: 20, elbow: 160, wrist: 40, grip: 80 }))}>Fold</button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1">
            <span />
            <Hold label="W" onHold={() => props.setDrive(1)} onRelease={() => props.setDrive(0)} />
            <span />
            <Hold label="A" onHold={() => props.setTurn(1)} onRelease={() => props.setTurn(0)} />
            <Hold label="S" onHold={() => props.setDrive(-1)} onRelease={() => props.setDrive(0)} />
            <Hold label="D" onHold={() => props.setTurn(-1)} onRelease={() => props.setTurn(0)} />
          </div>
        </>
      ) : null}
      {props.machine === "arm" ? (
        <>
          {["j1", "j2", "j3", "j4", "j5", "j6"].map((key, index) => (
            <Slider key={key} label={`J${index + 1}`} value={props.joints[key]} min={0} max={180} onChange={(value) => set(key, value)} />
          ))}
          <button type="button" className="mt-3 rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground" onClick={() => props.setJoints((c) => ({ ...c, j2: 40, j3: 130, j5: 70 }))}>Pick and place</button>
        </>
      ) : null}
      {props.machine === "dog" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {["Trot", "Stand", "Sit", "Wave", "Lie down"].map((item) => (
              <button key={item} type="button" onClick={() => props.setGait(item)} className={`rounded-full border px-2 py-1 text-xs ${props.gait === item ? "bg-muted" : ""}`}>{item}</button>
            ))}
          </div>
          <Slider label="Gait speed" value={props.gaitSpeed * 50} min={10} max={100} onChange={(value) => props.setGaitSpeed(value / 50)} />
          <Slider label="Body height" value={props.height * 100} min={10} max={100} onChange={(value) => props.setHeight(value / 100)} />
        </>
      ) : null}
      {props.machine === "drone" ? (
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => props.setArmed(true)}>Arm</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => { props.setArmed(true); props.setThrottle(0.7); }}>Take off</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => { props.setThrottle(0); props.setArmed(false); }}>Land</button>
          </div>
          <Slider label="Throttle" value={props.throttle * 100} min={0} max={100} onChange={(value) => props.setThrottle(value / 100)} />
          <Hold label="Roll" onHold={() => props.setTurn(1)} onRelease={() => props.setTurn(0)} />
          <Hold label="Forward" onHold={() => props.setDrive(1)} onRelease={() => props.setDrive(0)} />
          <Hold label="Yaw" onHold={() => props.setTurn(-1)} onRelease={() => props.setTurn(0)} />
        </>
      ) : null}
      {props.machine === "board" ? (
        <>
          <button type="button" className="rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground" onClick={() => props.setBlinkDelay(400)}>Upload sketch</button>
          <Slider label="Blink delay ms" value={props.blinkDelay} min={100} max={1200} onChange={props.setBlinkDelay} />
        </>
      ) : null}
    </div>
  );
}

function Hold({ label, onHold, onRelease }: { label: string; onHold: () => void; onRelease: () => void }) {
  return <button type="button" className="rounded-lg border border-border px-2 py-2 text-sm" onMouseDown={onHold} onMouseUp={onRelease} onMouseLeave={onRelease} onTouchStart={onHold} onTouchEnd={onRelease}>{label}</button>;
}

function AssemblePanel(props: Parameters<typeof ModePanel>[0]) {
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);
  return (
    <div>
      <p className="text-sm">{props.assemble} / {ASSEMBLE_STEPS.length}</p>
      <div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(props.assemble / ASSEMBLE_STEPS.length) * 100}%` }} /></div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => props.setAssemble((value) => Math.max(0, value - 1))}>Back</button>
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => props.setAssemble(0)}>Start</button>
        <button type="button" className="rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground" onClick={() => props.setAssemble((value) => Math.min(ASSEMBLE_STEPS.length, value + 1))}>Next</button>
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => {
          props.setAssemble(0);
          timer.current = window.setInterval(() => {
            props.setAssemble((value) => {
              if (value >= ASSEMBLE_STEPS.length) {
                if (timer.current) window.clearInterval(timer.current);
                return value;
              }
              return value + 1;
            });
          }, 450);
        }}>Auto build</button>
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => props.setAssemble(ASSEMBLE_STEPS.length)}>Show finished</button>
      </div>
      <ol className="mt-3 max-h-56 space-y-1 overflow-y-auto text-sm">
        {ASSEMBLE_STEPS.map((step) => (
          <li key={step.n}>
            <button type="button" className={step.n <= props.assemble ? "text-foreground" : "text-muted-foreground"} onClick={() => props.setAssemble(step.n)}>
              {step.n}. {step.title}
            </button>
          </li>
        ))}
      </ol>
      {props.assemble > 0 ? <p className="mt-2 text-xs text-muted-foreground">{ASSEMBLE_STEPS[props.assemble - 1]?.note}</p> : null}
    </div>
  );
}

function WirePanel(props: Parameters<typeof ModePanel>[0]) {
  const [missionId, setMissionId] = useState<(typeof WIRE_MISSIONS)[number]["id"]>("servo");
  const mission = WIRE_MISSIONS.find((item) => item.id === missionId) || WIRE_MISSIONS[0];
  const [pending, setPending] = useState<string | null>(null);
  const [wires, setWires] = useState<Record<string, string>>({});
  const [tip, setTip] = useState("");
  const [ran, setRan] = useState("");
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {WIRE_MISSIONS.map((item) => (
          <button key={item.id} type="button" className={`rounded-full border px-2 py-1 text-xs ${missionId === item.id ? "bg-muted" : ""}`} onClick={() => { setMissionId(item.id); setWires({}); setTip(""); setRan(""); }}>{item.title}</button>
        ))}
      </div>
      <p className="mt-2 text-sm">{mission.goal}</p>
      <p className="mt-2 text-xs text-muted-foreground">Part pins</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {mission.need.map((item) => (
          <button key={item.part} type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setPending(item.part)}>{item.part}{wires[item.part] ? ` → ${wires[item.part]}` : ""}</button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Board pins</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {BOARD_PINS.map((pin) => (
          <button key={pin} type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => {
            if (!pending) return;
            const need = mission.need.find((item) => item.part === pending);
            if (need && "pwm" in need && need.pwm && !PWM_PINS.has(pin)) {
              setTip(`${pending} needs a PWM pin such as D9 or D3.`);
              return;
            }
            setWires((current) => ({ ...current, [pending]: pin }));
            setPending(null);
            setTip("");
          }}>{pin}</button>
        ))}
      </div>
      {tip ? <p className="mt-2 text-sm text-destructive">{tip}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground" onClick={() => {
          const ok = mission.need.every((item) => wires[item.part] === item.board);
          setRan(ok ? "Mission passed. The 3D machine can run." : "A wire is missing or on the wrong pin.");
          if (ok && mission.id === "servo") props.setJoints((c) => ({ ...c, base: 30 }));
        }}>Run</button>
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setWires(Object.fromEntries(mission.need.map((item) => [item.part, item.board])))}>Wire it for me</button>
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => { setWires({}); setRan(""); }}>Clear</button>
      </div>
      {ran ? <p className="mt-2 text-sm">{ran}</p> : null}
    </div>
  );
}

function CodePanel(props: Parameters<typeof ModePanel>[0]) {
  const [tab, setTab] = useState<"script" | "arduino">("script");
  const [script, setScript] = useState(CODE_PRESETS["Wave hello"]);
  const [sketch, setSketch] = useState("Servo sweep");
  const [log, setLog] = useState("Ready.");
  async function run() {
    props.setMachine("rover");
    const lines = script.split("\n");
    for (const line of lines) {
      const call = line.trim();
      const num = Number(call.match(/\d+/)?.[0] || 0);
      if (call.startsWith("base")) props.setJoints((c) => ({ ...c, base: num }));
      if (call.startsWith("shoulder")) props.setJoints((c) => ({ ...c, shoulder: num }));
      if (call.startsWith("elbow")) props.setJoints((c) => ({ ...c, elbow: num }));
      if (call.startsWith("wrist")) props.setJoints((c) => ({ ...c, wrist: num }));
      if (call.startsWith("grip")) props.setJoints((c) => ({ ...c, grip: call.includes("open") ? 80 : call.includes("close") ? 10 : num }));
      if (call.startsWith("home")) props.setJoints((c) => ({ ...c, base: 90, shoulder: 75, elbow: 120, wrist: 100 }));
      if (call.startsWith("drive")) props.setDrive(call.includes("back") ? -1 : 1);
      if (call.startsWith("wait")) await new Promise((resolve) => setTimeout(resolve, Math.min(num || 300, 1200)));
      if (call.startsWith("print")) setLog("distance 60 cm");
    }
    props.setDrive(0);
    setLog((current) => (current === "distance 60 cm" ? current : "Script finished."));
  }
  return (
    <div>
      <div className="flex gap-2">
        <button type="button" className={`rounded-full border px-2 py-1 text-xs ${tab === "script" ? "bg-muted" : ""}`} onClick={() => setTab("script")}>Lab script</button>
        <button type="button" className={`rounded-full border px-2 py-1 text-xs ${tab === "arduino" ? "bg-muted" : ""}`} onClick={() => setTab("arduino")}>Arduino C++</button>
      </div>
      {tab === "script" ? (
        <>
          <div className="mt-2 flex flex-wrap gap-1">
            {Object.keys(CODE_PRESETS).map((name) => <button key={name} type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setScript(CODE_PRESETS[name])}>{name}</button>)}
          </div>
          <textarea className="mt-2 h-32 w-full rounded-lg border border-border bg-card p-2 font-mono text-xs" value={script} onChange={(event) => setScript(event.target.value)} />
          <button type="button" className="mt-2 rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground" onClick={() => void run()}>Run</button>
        </>
      ) : (
        <>
          <div className="mt-2 flex flex-wrap gap-1">
            {Object.keys(ARDUINO_SKETCHES).map((name) => <button key={name} type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setSketch(name)}>{name}</button>)}
          </div>
          <pre className="mt-2 max-h-40 overflow-auto rounded-lg border border-border p-2 font-mono text-[11px]">{ARDUINO_SKETCHES[sketch]}</pre>
          <div className="mt-2 flex gap-2">
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => void navigator.clipboard.writeText(ARDUINO_SKETCHES[sketch])}>Copy</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => { props.setMachine("rover"); props.setJoints((c) => ({ ...c, base: 140 })); }}>Show on robot</button>
          </div>
        </>
      )}
      <p className="mt-2 text-xs text-muted-foreground">{log}</p>
    </div>
  );
}

function SensorsPanel() {
  const [wall, setWall] = useState(60);
  const [pulse, setPulse] = useState(1500);
  const [mah, setMah] = useState(2500);
  const [ma, setMa] = useState(800);
  const echo = Math.round((wall * 2) / 0.0343);
  const angle = Math.round(((pulse - 1000) / 1000) * 180);
  const duty = ((pulse / 20000) * 100).toFixed(1);
  const hours = (0.8 * mah) / ma;
  return (
    <div>
      <Slider label="Wall cm" value={wall} min={2} max={400} onChange={setWall} />
      <p className="text-sm">Echo {echo} µs · reads {wall.toFixed(1)} cm</p>
      <p className="text-xs text-muted-foreground">distance = echo × 0.0343 cm/µs ÷ 2</p>
      <Slider label="Pulse µs" value={pulse} min={1000} max={2000} onChange={setPulse} />
      <p className="text-sm">Angle {angle}° · duty {duty}%</p>
      <Slider label="Capacity mAh" value={mah} min={500} max={6000} onChange={setMah} />
      <Slider label="Current mA" value={ma} min={100} max={3000} onChange={setMa} />
      <p className="text-sm">Runtime {hours.toFixed(2)} h at 80% · pack 7.4 V</p>
    </div>
  );
}

function SchematicDrawing({ name }: { name: string }) {
  const blocks: Record<string, string[]> = {
    "System block diagram": ["Sensor", "Controller", "Driver", "Motor"],
    "H-bridge motor driver": ["IN1", "IN2", "PWM", "Motor"],
    "Sensor wiring": ["5V", "TRIG", "ECHO", "GND"],
    "Power distribution": ["Battery", "Switch", "Driver", "5V rail"],
    "Board pinout": ["D9 PWM", "D10", "D11", "GND"],
    "PID control loop": ["Setpoint", "Error", "PID", "Plant"],
    "Arm kinematics": ["Target", "Shoulder", "Elbow", "Hand"],
    "Vision-language-action pipeline": ["Camera", "Instruction", "Plan", "Joints"],
    "6-axis arm kinematics": ["J1", "J2-J3", "J4-J6", "Tool"],
    "Sim-to-real loop": ["Sim", "Policy", "Robot", "Logs"],
  };
  const items = blocks[name] || blocks["System block diagram"];
  return (
    <svg viewBox="0 0 260 120" className="mt-3 h-32 w-full rounded-lg border border-border bg-card" role="img" aria-label={name}>
      {items.map((label, index) => {
        const x = 12 + index * 62;
        return (
          <g key={label}>
            <rect x={x} y="36" width="52" height="36" rx="6" fill={index % 2 ? "#a67c42" : "#0f4c5c"} />
            <text x={x + 6} y="58" fill="white" fontSize="9">{label}</text>
            {index < items.length - 1 ? <path d={`M${x + 52} 54 H${x + 62}`} stroke="currentColor" strokeWidth="2" /> : null}
          </g>
        );
      })}
      <text x="12" y="22" fontSize="11">{name}</text>
    </svg>
  );
}

function SchemPanel({ setJoints, setMachine }: { setJoints: Parameters<typeof ModePanel>[0]["setJoints"]; setMachine: (id: MachineId) => void }) {
  const [diagram, setDiagram] = useState("PID control loop");
  const [kp, setKp] = useState(1.2);
  const [target, setTarget] = useState(0.4);
  const diagrams = ["System block diagram", "H-bridge motor driver", "Sensor wiring", "Power distribution", "Board pinout", "PID control loop", "Arm kinematics", "Vision-language-action pipeline", "6-axis arm kinematics", "Sim-to-real loop"];
  const l1 = 0.5;
  const l2 = 0.4;
  const x = target;
  const y = 0.2;
  const d = Math.min(l1 + l2 - 0.01, Math.hypot(x, y));
  const elbow = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
  const shoulder = Math.atan2(y, x) + Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return (
    <div>
      <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto">
        {diagrams.map((item) => <button key={item} type="button" className={`rounded-full border px-2 py-1 text-xs ${diagram === item ? "bg-muted" : ""}`} onClick={() => setDiagram(item)}>{item}</button>)}
      </div>
      <p className="mt-3 text-sm font-medium">{diagram}</p>
      {diagram === "PID control loop" ? (
        <>
          <Slider label="Kp" value={kp * 10} min={0} max={40} onChange={(value) => setKp(value / 10)} />
          <div className="mt-2 flex flex-wrap gap-1">
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setKp(0.6)}>P only</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setKp(3.2)}>Too much P</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setKp(1.4)}>PD</button>
            <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setKp(1.8)}>Tuned PID</button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Kp {kp.toFixed(1)}. Higher P reaches faster and overshoots more.</p>
        </>
      ) : null}
      <SchematicDrawing name={diagram} />
      {diagram === "Arm kinematics" ? (
        <>
          <Slider label="Target x" value={target * 100} min={10} max={80} onChange={(value) => setTarget(value / 100)} />
          <p className="text-sm">Shoulder {(shoulder * 180 / Math.PI).toFixed(0)}° · elbow {(elbow * 180 / Math.PI).toFixed(0)}°</p>
          <button type="button" className="mt-2 rounded-full border px-2 py-1 text-xs" onClick={() => { setMachine("arm"); setJoints((c) => ({ ...c, j2: shoulder * 180 / Math.PI, j3: elbow * 180 / Math.PI })); }}>Send to the 3D arm</button>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">This diagram is a teaching sketch. Click a related part on the stage to open its card.</p>
      )}
    </div>
  );
}

function CalcPanel() {
  const [v, setV] = useState(5);
  const [r, setR] = useState(250);
  const [vf, setVf] = useState(2);
  const [ma, setMa] = useState(15);
  const [ratio, setRatio] = useState(48);
  const [rpm, setRpm] = useState(200);
  const [force, setForce] = useState(2);
  const [arm, setArm] = useState(4);
  const [cells, setCells] = useState(2);
  const [mah, setMah] = useState(2200);
  const [draw, setDraw] = useState(8);
  const [r1, setR1] = useState(1000);
  const [r2, setR2] = useState(1000);
  const [wheelRpm, setWheelRpm] = useState(120);
  const [radius, setRadius] = useState(0.033);
  const ledR = ((v - vf) / (ma / 1000));
  return (
    <div className="space-y-3 text-sm">
      <Slider label="Voltage" value={v} min={1} max={12} onChange={setV} />
      <Slider label="Resistance" value={r} min={10} max={1000} onChange={setR} />
      <p>Current {(v / r * 1000).toFixed(1)} mA · power {(v * v / r).toFixed(2)} W</p>
      <Slider label="LED Vf" value={vf * 10} min={15} max={35} onChange={(value) => setVf(value / 10)} />
      <Slider label="LED mA" value={ma} min={5} max={20} onChange={setMa} />
      <p>LED resistor {ledR.toFixed(0)} Ω</p>
      <Slider label="Gear ratio" value={ratio} min={1} max={100} onChange={setRatio} />
      <Slider label="Motor rpm" value={rpm} min={20} max={400} onChange={setRpm} />
      <p>Output {(rpm / ratio).toFixed(1)} rpm</p>
      <Slider label="Load N" value={force} min={1} max={20} onChange={setForce} />
      <Slider label="Arm cm" value={arm} min={1} max={20} onChange={setArm} />
      <p>Torque {(force * arm / 100).toFixed(2)} N·m</p>
      <Slider label="Cells" value={cells} min={1} max={6} onChange={setCells} />
      <Slider label="mAh" value={mah} min={500} max={6000} onChange={setMah} />
      <Slider label="Draw A" value={draw} min={1} max={40} onChange={setDraw} />
      <p>{(cells * 3.7).toFixed(1)} V · runtime {((0.8 * mah) / (draw * 1000) * 60).toFixed(1)} min</p>
      <Slider label="R1" value={r1} min={100} max={10000} onChange={setR1} />
      <Slider label="R2" value={r2} min={100} max={10000} onChange={setR2} />
      <p>Divider out {(v * r2 / (r1 + r2)).toFixed(2)} V</p>
      <Slider label="Wheel rpm" value={wheelRpm} min={10} max={300} onChange={setWheelRpm} />
      <p>Wheel speed {(wheelRpm * 2 * Math.PI * radius / 60).toFixed(2)} m/s at r {radius} m</p>
      <button type="button" className="text-xs text-primary" onClick={() => setRadius(0.05)}>Use 50 mm radius</button>
    </div>
  );
}

function PartsPanel({ setMachine, setSelected }: { setMachine: (id: MachineId) => void; setSelected: (id: string) => void }) {
  const [filter, setFilter] = useState<MachineId | "all">("all");
  const [flipped, setFlipped] = useState<string | null>(null);
  const list = filter === "all" ? LAB_PARTS : partsFor(filter);
  return (
    <div>
      <div className="flex flex-wrap gap-1">
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setFilter("all")}>All {LAB_PARTS.length}</button>
        {MACHINES.map((item) => <button key={item.id} type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setFilter(item.id)}>{item.label}</button>)}
      </div>
      <ul className="mt-2 max-h-72 space-y-2 overflow-y-auto">
        {list.map((part) => (
          <li key={part.id}>
            <button type="button" className="w-full rounded-lg border border-border p-2 text-left text-sm" onClick={() => setFlipped(part.id)}>
              <span className="font-medium">{part.name}</span>
              <span className="block text-xs text-muted-foreground">{flipped === part.id ? `${part.fn} ${part.spec}` : part.category}</span>
            </button>
            <button type="button" className="mt-1 text-xs text-primary" onClick={() => { setMachine(part.machine); setSelected(part.id); }}>Show in 3D</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FindPanel({ setMachine, setHighlight }: { setMachine: (id: MachineId) => void; setHighlight: (id: string | null) => void }) {
  const pool = useMemo(() => LAB_PARTS.slice(0, 24), []);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [start] = useState(() => Date.now());
  const target = pool[round % pool.length];
  return (
    <div>
      <p className="text-sm">Round {Math.min(round + 1, 8)} / 8 · score {score}</p>
      <p className="mt-2 text-sm">Click the {target.name}.</p>
      <p className="text-xs text-muted-foreground">Timer runs while you search. Use the stage click, or the buttons here.</p>
      <div className="mt-2 flex gap-2">
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => { setMachine(target.machine); setHighlight(target.id); }}>Hint</button>
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setRound((value) => Math.min(8, value + 1))}>Skip</button>
        <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => { setScore((value) => value + 1); setRound((value) => value + 1); setHighlight(null); }}>Mark found</button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{Math.round((Date.now() - start) / 1000)} s elapsed</p>
    </div>
  );
}

function QuizPanel({ progress, setProgress }: { progress: Progress; setProgress: (value: Progress | ((current: Progress) => Progress)) => void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const item = QUIZ[index];
  return (
    <div>
      <p className="text-sm font-medium">{item.q}</p>
      <div className="mt-2 space-y-1">
        {item.choices.map((choice, choiceIndex) => (
          <button key={choice} type="button" className="block w-full rounded-lg border px-2 py-1.5 text-left text-sm" onClick={() => {
            setPicked(choiceIndex);
            if (choiceIndex === item.a) setProgress((current) => ({ ...current, quiz: Math.max(current.quiz, index + 1) }));
          }}>{choice}</button>
        ))}
      </div>
      {picked != null ? <p className="mt-2 text-sm text-muted-foreground">{picked === item.a ? "Correct. " : "Not that one. "}{item.why}</p> : null}
      <button type="button" className="mt-2 rounded-full border px-2 py-1 text-xs" onClick={() => { setIndex((value) => Math.min(QUIZ.length - 1, value + 1)); setPicked(null); }}>Next</button>
      <p className="mt-2 text-xs text-muted-foreground">Saved score {progress.quiz} / 12</p>
    </div>
  );
}

function ComparePanel({ setHighlight, setMachine }: { setHighlight: (id: string | null) => void; setMachine: (id: MachineId) => void }) {
  const [kind, setKind] = useState<"motors" | "sensors" | "boards">("motors");
  const rows = {
    motors: [["DC gear motor", "Wheels, cheap, needs a driver"], ["Hobby servo", "Arm joints, PWM angle"], ["Stepper", "Open-loop position"], ["Brushless", "Drone lift, needs an ESC"]],
    sensors: [["Ultrasonic", "Cheap range, 2 to 400 cm"], ["IR distance", "Short range, light dependent"], ["Lidar", "Scan for mapping"], ["Camera", "Images for perception"]],
    boards: [["Microcontroller", "Pins, PWM, sketches"], ["Single-board computer", "Linux and ROS 2"], ["Flight controller", "Attitude loop on the craft"], ["PC + ROS 2", "Planning and logging"]],
  }[kind];
  return (
    <div>
      <div className="flex gap-1">
        {(["motors", "sensors", "boards"] as const).map((item) => <button key={item} type="button" className={`rounded-full border px-2 py-1 text-xs ${kind === item ? "bg-muted" : ""}`} onClick={() => setKind(item)}>{item}</button>)}
      </div>
      <ul className="mt-2 space-y-1 text-sm">
        {rows.map(([name, detail]) => (
          <li key={name}>
            <button type="button" className="text-left" onClick={() => {
              if (name.includes("servo")) { setMachine("rover"); setHighlight("baseServo"); }
              else if (name.includes("Ultrasonic")) { setMachine("rover"); setHighlight("sonar"); }
              else if (name.includes("Microcontroller")) { setMachine("board"); setHighlight("mcu"); }
              else if (name.includes("Brushless")) { setMachine("drone"); setHighlight("m1"); }
              else setHighlight("driver");
            }}>{name} — {detail}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ControlLabs({ setJoints, reduced }: { setJoints: (value: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)) => void; reduced: boolean }) {
  const [tab, setTab] = useState<"vla" | "pid" | "sim">("vla");
  const [instruction, setInstruction] = useState("Pick red cube");
  const [plan, setPlan] = useState<string[]>([]);
  const [kp, setKp] = useState(2.2);
  const [friction, setFriction] = useState(0.6);
  const [latency, setLatency] = useState(20);
  const [backlash, setBacklash] = useState(2);
  const [payload, setPayload] = useState(1);
  const [randomize, setRandomize] = useState(false);
  const metrics = useMemo(() => {
    const harsh = (1 - friction) + latency / 100 + backlash / 20 + payload / 8;
    const success = Math.max(0.15, Math.min(0.98, 0.92 - harsh * 0.25 + (randomize ? 0.05 : 0)));
    return { success, track: 0.04 + harsh * 0.08, tilt: 2 + harsh * 6, slip: 0.02 + harsh * 0.1 };
  }, [friction, latency, backlash, payload, randomize]);

  return (
    <section className="mt-12">
      <h2 className="text-2xl">Interactive control labs</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button id="vla" type="button" className={`rounded-full border px-3 py-1.5 text-sm ${tab === "vla" ? "bg-muted" : ""}`} onClick={() => setTab("vla")}>VLA Sandbox</button>
        <button type="button" className={`rounded-full border px-3 py-1.5 text-sm ${tab === "pid" ? "bg-muted" : ""}`} onClick={() => setTab("pid")}>PID Tuner</button>
        <button id="sim" type="button" className={`rounded-full border px-3 py-1.5 text-sm ${tab === "sim" ? "bg-muted" : ""}`} onClick={() => setTab("sim")}>Sim-to-Real Lab</button>
      </div>
      <div className="float-card mt-4 p-5">
        {tab === "vla" ? (
          <div>
            <p className="text-sm text-muted-foreground">Browser simulation, not a trained vision-language-action model. The page parses the instruction, writes a short plan, and moves the 3D arm with inverse kinematics.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input className="h-10 flex-1 rounded-full border border-border px-3 text-sm" value={instruction} onChange={(event) => setInstruction(event.target.value)} />
              <button type="button" className="rounded-full bg-primary px-4 text-sm text-primary-foreground" onClick={() => {
                const text = instruction.toLowerCase();
                const next = text.includes("stack") ? ["look", "grasp", "lift", "stack"] : text.includes("bin") ? ["look", "grasp", "carry", "drop"] : ["look", "reach", "grasp", "lift"];
                setPlan(next);
                setJoints((c) => ({ ...c, j2: 50, j3: 120, j5: 80 }));
              }}>Run instruction</button>
            </div>
            <ol className="mt-3 list-decimal pl-5 text-sm">{plan.map((step) => <li key={step}>{step}</li>)}</ol>
            {plan.length ? <p className="mt-2 font-mono text-xs">tokens: dx 0.02 · dy 0.00 · dz -0.04 · grip close · steps {plan.length} · planning score 0.74</p> : null}
          </div>
        ) : null}
        {tab === "pid" ? (
          <div>
            <Slider label="Kp" value={kp * 10} min={0} max={60} onChange={(value) => setKp(value / 10)} />
            <p className="mt-2 text-sm">Overshoot {Math.max(0, (kp - 1.5) * 8).toFixed(1)}% · settling {Math.max(0.4, 2.4 - kp * 0.3).toFixed(2)} s · steady-state error {Math.max(0, 0.08 - kp * 0.02).toFixed(3)}</p>
            <div className="mt-3 h-3 rounded-full bg-muted"><div className="h-3 rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, 40 + kp * 12)}%`, transitionDuration: reduced ? "0ms" : "400ms" }} /></div>
          </div>
        ) : null}
        {tab === "sim" ? (
          <div>
            <Slider label="Floor friction" value={friction * 100} min={10} max={100} onChange={(value) => setFriction(value / 100)} />
            <Slider label="Camera latency ms" value={latency} min={0} max={120} onChange={setLatency} />
            <Slider label="Backlash deg" value={backlash} min={0} max={12} onChange={setBacklash} />
            <Slider label="Payload kg" value={payload * 10} min={0} max={40} onChange={(value) => setPayload(value / 10)} />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => { setFriction(0.8); setLatency(10); setBacklash(1); setPayload(0.5); }}>Ideal</button>
              <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => { setFriction(0.25); setLatency(80); setBacklash(8); setPayload(3); }}>Harsh</button>
              <button type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => setRandomize((value) => !value)}>{randomize ? "Domain randomization on" : "Domain randomization off"}</button>
            </div>
            <p className="mt-3 text-sm">20 episodes · success {(metrics.success * 100).toFixed(0)}% · tracking error {metrics.track.toFixed(3)} · tilt {metrics.tilt.toFixed(1)}° · foot slip {metrics.slip.toFixed(3)}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function BuildLabs() {
  const [left, setLeft] = useState(PLATFORMS[0].id);
  const [right, setRight] = useState(PLATFORMS[3].id);
  const [preset, setPreset] = useState<keyof typeof BOM_PRESETS>("Rover");
  const [off, setOff] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const rows = BOM_PRESETS[preset].filter((item) => !off.includes(item.name));
  const totals = rows.reduce((sum, item) => ({ cost: sum.cost + item.cost, mass: sum.mass + item.mass, power: sum.power + item.power }), { cost: 0, mass: 0, power: 0 });
  const a = PLATFORMS.find((item) => item.id === left) || PLATFORMS[0];
  const b = PLATFORMS.find((item) => item.id === right) || PLATFORMS[1];
  return (
    <section className="mt-12">
      <h2 className="text-2xl">Build and compare labs</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="float-card p-5">
          <h3 className="text-lg">Robot compare</h3>
          <div className="mt-3 flex gap-2">
            <select value={left} onChange={(event) => setLeft(event.target.value)} className="h-10 border border-border px-3 text-sm">{PLATFORMS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <select value={right} onChange={(event) => setRight(event.target.value)} className="h-10 border border-border px-3 text-sm">{PLATFORMS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </div>
          <table className="data-table mt-3">
            <tbody>
              {(["dof", "payload", "reach", "weight", "rate", "actuator"] as const).map((key) => (
                <tr key={key}><th>{key}</th><td>{a[key]}</td><td>{b[key]}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs"><a href={a.href} className="text-primary hover:underline" rel="noreferrer">{a.name} datasheet</a> · <a href={b.href} className="text-primary hover:underline" rel="noreferrer">{b.name} datasheet</a></p>
        </div>
        <div className="float-card p-5">
          <h3 className="text-lg">Hardware BOM builder</h3>
          <p className="mt-1 text-xs text-muted-foreground">Prices, masses, and power are planning estimates.</p>
          <select value={preset} onChange={(event) => { setPreset(event.target.value as keyof typeof BOM_PRESETS); setOff([]); }} className="mt-3 h-10 border border-border px-3 text-sm">
            {Object.keys(BOM_PRESETS).map((name) => <option key={name}>{name}</option>)}
          </select>
          <ul className="mt-3 space-y-1 text-sm">
            {BOM_PRESETS[preset].map((item) => (
              <li key={item.name}>
                <label className="flex gap-2"><input type="checkbox" checked={!off.includes(item.name)} onChange={() => setOff((current) => current.includes(item.name) ? current.filter((name) => name !== item.name) : [...current, item.name])} />{item.group}: {item.name} · ${item.cost}</label>
                <div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(100, item.cost / 10)}%` }} /></div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">Total ${totals.cost} · {totals.mass} g · {totals.power} W peak</p>
          <button type="button" className="mt-2 rounded-full border px-3 py-1 text-sm" onClick={() => { void navigator.clipboard.writeText(rows.map((item) => `${item.group}, ${item.name}, $${item.cost}`).join("\n")); setCopied(true); }}>Copy BOM</button>
          {copied ? <p className="mt-1 text-xs text-muted-foreground">BOM copied.</p> : null}
        </div>
      </div>
      <div className="float-card mt-4 p-5">
        <h3 className="text-lg">Quick-start commands</h3>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {QUICKSTARTS.map((item) => (
            <li key={item.name}>
              <Link href={`/resources/${item.stack}`} className="text-sm font-medium text-primary hover:underline">{item.name}</Link>
              <pre className="mt-1 overflow-x-auto rounded-lg bg-muted p-2 font-mono text-[11px]">{item.cmd}</pre>
              <button type="button" className="mt-1 text-xs text-primary" onClick={() => void navigator.clipboard.writeText(item.cmd)}>Copy</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Learning({ jump, progress, setProgress }: { jump: (mode: string) => void; progress: Progress; setProgress: (value: Progress | ((current: Progress) => Progress)) => void }) {
  return (
    <section className="mt-12 pb-10">
      <h2 className="text-2xl">Seven steps from zero to robot engineer</h2>
      <ol className="mt-4 grid gap-3 md:grid-cols-2">
        {ROADMAP.map((step) => (
          <li key={step.n}>
            <button type="button" className="float-card w-full p-4 text-left" onClick={() => jump(step.mode)}>
              <p className="font-mono text-xs text-muted-foreground">Step {step.n}</p>
              <h3 className="mt-1 text-base">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{step.detail}</p>
            </button>
          </li>
        ))}
      </ol>
      <h2 className="mt-10 text-2xl">Fourteen lessons</h2>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {LESSONS.map((lesson) => (
          <li key={lesson.title} className="float-card p-4">
            <h3 className="text-base">{lesson.title}</h3>
            <p className="mt-1 font-mono text-xs">{lesson.formula}</p>
            <p className="mt-2 text-sm text-muted-foreground">{lesson.detail}</p>
            <button type="button" className="mt-3 text-sm text-primary" onClick={() => { jump(lesson.jump); setProgress((current) => ({ ...current, lessons: current.lessons.includes(lesson.title) ? current.lessons : [...current.lessons, lesson.title] })); }}>Try it</button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">Saved lessons: {progress.lessons.length} / 14</p>
      <section id="recipes" className="mt-10">
        <h2 className="text-2xl">Build recipes</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {labRecipes.map((recipe) => (
            <li key={recipe.id}>
              <Link href={`/lab/${recipe.id}`} className="float-card block p-4 hover:-translate-y-0.5">
                <h3 className="text-base">{recipe.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{recipe.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm"><Link href="/library/modern-robotics" className="text-primary hover:underline">Modern Robotics</Link> · <Link href="/wiki/papers/landmark" className="text-primary hover:underline">Landmark papers</Link> · <Link href="/labs/ground" className="text-primary hover:underline">Domain 3D bays</Link></p>
      </section>
    </section>
  );
}
