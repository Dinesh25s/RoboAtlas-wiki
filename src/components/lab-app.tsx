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
  LAB_LIBRARY,
  LAB_PARTS,
  LESSONS,
  MACHINES,
  PLATFORMS,
  PWM_PINS,
  QUICKSTART_STEPS,
  QUICKSTARTS,
  QUIZ,
  ROADMAP,
  WIRE_MISSIONS,
  partsFor,
  type MachineId,
} from "@/lib/lab-data";
import { labRecipes } from "@/lib/lab";
import type { StagePose, StageView } from "@/components/lab-stage";
import { CodeEditor, ResponseChart, SchematicBoard, Scope, VlaWorkspace, WireCanvas, stepResponse, useEpisodeChart } from "@/components/lab-visuals";

const LabStage = dynamic(() => import("@/components/lab-stage").then((mod) => mod.LabStage), {
  ssr: false,
  loading: () => <div className="flex h-full min-h-[460px] items-center justify-center bg-[#050505] font-mono text-xs text-[#9a9a9a]">Loading 3D studio stage…</div>,
});
const SimDogStage = dynamic(() => import("@/components/lab-stage").then((mod) => mod.SimDogStage), { ssr: false });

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
const DEFAULT_JOINTS = { base: 90, shoulder: 75, elbow: 120, wrist: 100, grip: 40, j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90, armGrip: 60 };

function expandScriptLines(source: string): string[] {
  const out: string[] = [];
  const rawLines = source.split("\n");
  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i].trim();
    if (!line || line.startsWith("//")) continue;
    const repeatMatch = line.match(/^repeat\s*\(\s*(\d+)\s*\)\s*\{$/);
    if (repeatMatch) {
      const count = Math.min(20, Math.max(0, Number(repeatMatch[1])));
      const block: string[] = [];
      let j = i + 1;
      while (j < rawLines.length && !rawLines[j].trim().startsWith("}")) {
        const inner = rawLines[j].trim();
        if (inner && !inner.startsWith("//")) block.push(inner);
        j += 1;
      }
      for (let k = 0; k < count; k += 1) out.push(...block);
      i = j;
      continue;
    }
    if (line !== "}") out.push(line);
  }
  return out;
}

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
  const [view, setView] = useState<StageView>("three");
  const [autoRotate, setAutoRotate] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  const [joints, setJoints] = useState<Record<string, number>>(DEFAULT_JOINTS);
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
  const [sonarPing, setSonarPing] = useState(false);
  const [wallCm, setWallCm] = useState(60);
  const [sweep, setSweep] = useState(false);
  const [armDemo, setArmDemo] = useState(false);
  const [ledMode, setLedMode] = useState<"auto" | "on" | "off">("auto");
  const [ledBlinkUntil, setLedBlinkUntil] = useState(0);
  const [txFlashUntil, setTxFlashUntil] = useState(0);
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
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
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
  const pose: StagePose = {
    joints,
    drive,
    turn,
    gait,
    gaitSpeed,
    height,
    throttle,
    armed,
    blink,
    exploded,
    labels,
    highlight,
    selected,
    shown,
    reduced,
    sonarPing,
    wallCm,
    sweep,
    armDemo,
    ledMode,
    ledBlinkUntil,
    txFlashUntil,
  };
  const part = LAB_PARTS.find((item) => item.id === selected) || null;
  const partIndex = part ? partsFor(part.machine).findIndex((item) => item.id === part.id) + 1 : 0;

  function selectPart(id: string) {
    setSelected(id);
    const found = LAB_PARTS.find((item) => item.id === id);
    if (found) setMachine(found.machine);
    if (mode === "find") window.dispatchEvent(new CustomEvent("lab-find", { detail: id }));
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
    window.requestAnimationFrame(() => {
      document.getElementById("lab-stage")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  }

  return (
    <div>
      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Lab sections">
        {[
          ["#lab-stage", "Modes"],
          ["#control-labs", "Control labs"],
          ["#build-labs", "Build & compare"],
          ["#roadmap", "Roadmap"],
          ["#lessons", "Lessons"],
          ["#lab-library", "Library"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="rounded-xl border border-border bg-card px-3 py-1.5 text-[13px] font-medium transition-colors hover:border-foreground">
            {label}
          </a>
        ))}
      </nav>

      <div id="lab-stage" className="grid overflow-hidden rounded-xl border border-border bg-background lg:min-h-[680px] lg:grid-cols-[204px_minmax(0,1fr)_360px]">
        {/* Left Mode Rail */}
        <nav className="order-2 border-t border-border bg-background p-2 lg:order-1 lg:max-h-[720px] lg:overflow-y-auto lg:border-r lg:border-t-0" aria-label="Pick a mode">
          <p className="px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Pick a mode</p>
          <div className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
            {MODES.map(([id, label, detail], index) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setMode(id);
                    if (id === "sensors") {
                      setMachine("rover");
                      setSonarPing(true);
                    } else {
                      setSonarPing(false);
                    }
                    if (id === "assemble" || id === "wire" || id === "find" || id === "quiz") {
                      setSweep(false);
                      setArmDemo(false);
                    }
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition-colors ${
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-transparent hover:bg-secondary"
                  }`}
                >
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-[7px] border font-mono text-[11px] font-bold ${
                      active ? "border-primary bg-primary text-white" : "border-input text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span>
                    <span className="block text-[13.5px] font-semibold leading-tight">{label}</span>
                    <span className={`hidden text-[11px] xl:block ${active ? "opacity-75" : "text-muted-foreground"}`}>{detail}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Center 3D Stage */}
        <div className="relative order-1 min-h-[450px] bg-[#050505] lg:order-2 lg:min-h-[680px]">
          <LabStage
            machine={machine}
            pose={pose}
            view={view}
            autoRotate={autoRotate && !reduced}
            focusPartId={selected}
            focusTick={focusTick}
            onSelect={selectPart}
          />

          {/* Top machine selector */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex justify-center">
            <div className="pointer-events-auto flex max-w-full gap-1 overflow-x-auto rounded-xl border border-input bg-background p-1">
              {MACHINES.map((item) => {
                const active = machine === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMachine(item.id);
                      setSelected(null);
                      setHighlight(null);
                      setLabels(false);
                      setSweep(false);
                      setArmDemo(false);
                    }}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                      active ? "bg-foreground text-background" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom stage toolbar */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
            <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-xl border border-input bg-background p-1.5">
              <div className="inline-flex items-center gap-0.5 rounded-lg bg-secondary p-0.5" role="group" aria-label="Camera view">
                <span className="hidden px-2 font-mono text-[11px] font-semibold text-muted-foreground sm:inline">View</span>
                {(
                  [
                    ["three", "3/4"],
                    ["front", "Front"],
                    ["side", "Side"],
                    ["top", "Top"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setView(id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      view === id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-pressed={autoRotate}
                onClick={() => setAutoRotate((value) => !value)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  autoRotate ? "border-primary text-primary" : "border-input text-foreground hover:border-foreground"
                }`}
              >
                <span className={`size-2 rounded-full border ${autoRotate ? "border-primary bg-primary" : "border-muted-foreground"}`} />
                {autoRotate ? "Stop rotate" : "Auto rotate"}
              </button>
              <button
                type="button"
                aria-pressed={exploded}
                onClick={() => setExploded((value) => !value)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  exploded ? "border-primary text-primary" : "border-input text-foreground hover:border-foreground"
                }`}
              >
                <span className={`size-2 rounded-full border ${exploded ? "border-primary bg-primary" : "border-muted-foreground"}`} />
                {exploded ? "Assemble view" : "Exploded view"}
              </button>
              <button
                type="button"
                aria-pressed={labels}
                onClick={() => setLabels((value) => !value)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  labels ? "border-primary text-primary" : "border-input text-foreground hover:border-foreground"
                }`}
              >
                <span className={`size-2 rounded-full border ${labels ? "border-primary bg-primary" : "border-muted-foreground"}`} />
                {labels ? "Hide labels" : "Labels"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setView("three");
                  setExploded(false);
                  setLabels(false);
                  setAutoRotate(false);
                  setSelected(null);
                  setHighlight(null);
                  setSweep(false);
                  setArmDemo(false);
                  setLedMode("auto");
                  setJoints(DEFAULT_JOINTS);
                }}
                className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-foreground"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Right Control Panel */}
        <aside className="order-3 border-t border-border bg-background p-4 lg:max-h-[720px] lg:overflow-y-auto lg:border-l lg:border-t-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Mode {MODES.findIndex((item) => item[0] === mode) + 1}
          </p>
          <h2 className="mt-1 text-xl font-semibold">{MODES.find((item) => item[0] === mode)?.[1]}</h2>
          <ol className="mt-3 space-y-1.5 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
            {HOW[mode].map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span className="grid size-4 shrink-0 place-items-center rounded-full bg-primary font-mono text-[10px] font-bold text-white">{index + 1}</span>
                <span className="text-foreground">{step}</span>
              </li>
            ))}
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
              setSonarPing={setSonarPing}
              wallCm={wallCm}
              setWallCm={setWallCm}
              sweep={sweep}
              setSweep={setSweep}
              armDemo={armDemo}
              setArmDemo={setArmDemo}
              ledMode={ledMode}
              setLedMode={setLedMode}
              setLedBlinkUntil={setLedBlinkUntil}
              setTxFlashUntil={setTxFlashUntil}
              progress={progress}
              setProgress={setProgress}
            />
          </div>

          {part && (mode === "explore" || mode === "parts" || mode === "find" || mode === "assemble") ? (
            <div className="mt-4 rounded-xl border border-input border-l-4 border-l-primary bg-card p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-primary">
                  PART {partIndex > 0 ? `#${partIndex}` : ""} · {part.category.toUpperCase()}
                </span>
                <button type="button" className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setSelected(null)} aria-label="Close part details">
                  ✕
                </button>
              </div>
              <p className="mt-1 text-base font-semibold">{part.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-foreground/85">{part.fn}</p>
              <p className="mt-2 border-t border-border pt-2 font-mono text-[11px] text-muted-foreground">{part.spec}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="rounded-lg border border-input bg-secondary px-2.5 py-1 text-xs font-semibold hover:border-foreground" onClick={() => setFocusTick((t) => t + 1)}>
                  Zoom in
                </button>
                <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold hover:border-foreground" onClick={() => setMode("parts")}>
                  Open in Parts
                </button>
              </div>
              {part.stack ? (
                <Link href={`/resources/${part.stack}`} className="mt-2 inline-block text-xs font-medium text-primary hover:underline">
                  Open catalog record →
                </Link>
              ) : null}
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
  setSonarPing: (value: boolean) => void;
  wallCm: number;
  setWallCm: (value: number) => void;
  sweep: boolean;
  setSweep: (value: boolean) => void;
  armDemo: boolean;
  setArmDemo: (value: boolean) => void;
  ledMode: "auto" | "on" | "off";
  setLedMode: (value: "auto" | "on" | "off") => void;
  setLedBlinkUntil: (value: number) => void;
  setTxFlashUntil: (value: number) => void;
  progress: Progress;
  setProgress: (value: Progress | ((current: Progress) => Progress)) => void;
}) {
  const { mode } = props;
  if (mode === "explore") return <ExplorePanel {...props} />;
  if (mode === "assemble") return <AssemblePanel {...props} />;
  if (mode === "wire") return <WirePanel {...props} />;
  if (mode === "code") return <CodePanel {...props} />;
  if (mode === "sensors") return <SensorsPanel wallCm={props.wallCm} setWallCm={props.setWallCm} setSonarPing={props.setSonarPing} sweep={props.sweep} setSweep={props.setSweep} setMachine={props.setMachine} setJoints={props.setJoints} />;
  if (mode === "schem") return <SchemPanel setJoints={props.setJoints} setMachine={props.setMachine} />;
  if (mode === "calc") return <CalcPanel />;
  if (mode === "parts") return <PartsPanel setMachine={props.setMachine} setSelected={props.setSelected} />;
  if (mode === "find") return <FindPanel setMachine={props.setMachine} setHighlight={props.setHighlight} />;
  if (mode === "quiz") return <QuizPanel progress={props.progress} setProgress={props.setProgress} />;
  return <ComparePanel setHighlight={props.setHighlight} setMachine={props.setMachine} />;
}

function Slider({ label, value, min, max, unit, display, onChange }: { label: string; value: number; min: number; max: number; unit?: string; display?: string; onChange: (value: number) => void }) {
  return (
    <label className="mt-2 block text-[13px]">
      <span className="flex justify-between gap-3 font-medium">
        <span>{label}</span>
        <span className="font-mono text-xs text-primary">{display ?? `${Math.round(value)}${unit ? ` ${unit}` : ""}`}</span>
      </span>
      <input className="lab-range mt-1 w-full" type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function ExplorePanel(props: Parameters<typeof ModePanel>[0]) {
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const set = (key: string, value: number) => {
    if (key === "base") props.setSweep(false);
    if (key.startsWith("j") || key === "armGrip") props.setArmDemo(false);
    props.setJoints((current) => ({ ...current, [key]: value }));
  };
  return (
    <div>
      {props.machine === "rover" ? (
        <>
          <div className="rounded-xl border border-border p-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Arm joints</p>
            <Slider label="1 Base" value={props.joints.base} min={0} max={180} unit="°" onChange={(value) => set("base", value)} />
            <Slider label="2 Shoulder" value={props.joints.shoulder} min={0} max={180} unit="°" onChange={(value) => set("shoulder", value)} />
            <Slider label="3 Elbow" value={props.joints.elbow} min={0} max={180} unit="°" onChange={(value) => set("elbow", value)} />
            <Slider label="4 Wrist" value={props.joints.wrist} min={0} max={180} unit="°" onChange={(value) => set("wrist", value)} />
            <Slider label="5 Gripper" value={props.joints.grip} min={0} max={100} unit="%" onChange={(value) => set("grip", value)} />
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold hover:border-foreground" onClick={() => { props.setSweep(false); props.setJoints((c) => ({ ...c, base: 90, shoulder: 75, elbow: 120, wrist: 100, grip: 40 })); }}>Home</button>
              <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold hover:border-foreground" onClick={() => { props.setSweep(false); props.setJoints((c) => ({ ...c, base: 90, shoulder: 40, elbow: 140, wrist: 80, grip: 20 })); }}>Reach</button>
              <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold hover:border-foreground" onClick={() => { props.setSweep(false); props.setJoints((c) => ({ ...c, base: 90, shoulder: 160, elbow: 40, wrist: 90, grip: 40 })); }}>Point up</button>
              <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold hover:border-foreground" onClick={() => { props.setSweep(false); props.setJoints((c) => ({ ...c, base: 90, shoulder: 165, elbow: 20, wrist: 150, grip: 70 })); }}>Fold</button>
              <button type="button" aria-pressed={props.sweep} className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${props.sweep ? "border-primary bg-primary text-white" : "border-input hover:border-foreground"}`} onClick={() => props.setSweep(!props.sweep)}>{props.sweep ? "Sweeping" : "Sweep"}</button>
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-border p-3">
            <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Drive · W A S D</p>
            <div className="grid grid-cols-3 gap-1.5">
              <span />
              <Hold label="W" onHold={() => props.setDrive(1)} onRelease={() => props.setDrive(0)} />
              <span />
              <Hold label="A" onHold={() => props.setTurn(1)} onRelease={() => props.setTurn(0)} />
              <Hold label="S" onHold={() => props.setDrive(-1)} onRelease={() => props.setDrive(0)} />
              <Hold label="D" onHold={() => props.setTurn(-1)} onRelease={() => props.setTurn(0)} />
            </div>
          </div>
        </>
      ) : null}
      {props.machine === "arm" ? (
        <div className="rounded-xl border border-border p-3">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">6-axis joints</p>
          {["j1", "j2", "j3", "j4", "j5", "j6"].map((key, index) => (
            <Slider key={key} label={`J${index + 1}`} value={props.joints[key]} min={0} max={180} unit="°" onChange={(value) => set(key, value)} />
          ))}
          <Slider label="Gripper" value={props.joints.armGrip ?? 60} min={0} max={100} unit="%" onChange={(value) => set("armGrip", value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" aria-pressed={props.armDemo} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${props.armDemo ? "border border-foreground bg-foreground text-background" : "bg-primary text-white"}`} onClick={() => props.setArmDemo(!props.armDemo)}>{props.armDemo ? "Stop demo" : "Pick and place"}</button>
            <button type="button" className="rounded-lg border border-input px-3 py-1.5 text-xs font-semibold hover:border-foreground" onClick={() => { props.setArmDemo(false); props.setJoints((c) => ({ ...c, j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90, armGrip: 60 })); }}>Home</button>
          </div>
        </div>
      ) : null}
      {props.machine === "dog" ? (
        <div className="rounded-xl border border-border p-3">
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Gait &amp; posture</p>
          <div className="flex flex-wrap gap-1.5">
            {["Trot", "Stand", "Sit", "Wave", "Lie down"].map((item) => (
              <button key={item} type="button" onClick={() => props.setGait(item)} className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${props.gait === item ? "border-foreground bg-foreground text-background" : "border-input hover:border-foreground"}`}>{item}</button>
            ))}
          </div>
          <Slider label="Gait speed" value={props.gaitSpeed * 50} min={10} max={100} unit="%" onChange={(value) => props.setGaitSpeed(value / 50)} />
          <Slider label="Body height" value={props.height * 100} min={10} max={100} unit="%" onChange={(value) => props.setHeight(value / 100)} />
        </div>
      ) : null}
      {props.machine === "drone" ? (
        <div className="rounded-xl border border-border p-3">
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Flight deck</p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${props.armed ? "border-primary bg-primary text-white" : "border-input"}`} onClick={() => props.setArmed(!props.armed)}>{props.armed ? "Armed" : "Arm"}</button>
            <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold hover:border-foreground" onClick={() => { props.setArmed(true); props.setThrottle(0.7); }}>Take off</button>
            <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold hover:border-foreground" onClick={() => { props.setThrottle(0); props.setArmed(false); }}>Land</button>
          </div>
          <Slider label="Throttle" value={props.throttle * 100} min={0} max={100} unit="%" onChange={(value) => { props.setThrottle(value / 100); if (value > 0 && !props.armed) props.setArmed(true); }} />
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            <Hold label="Roll" onHold={() => props.setTurn(1)} onRelease={() => props.setTurn(0)} />
            <Hold label="Forward" onHold={() => props.setDrive(1)} onRelease={() => props.setDrive(0)} />
            <Hold label="Yaw" onHold={() => props.setTurn(-1)} onRelease={() => props.setTurn(0)} />
          </div>
        </div>
      ) : null}
      {props.machine === "board" ? (
        <div className="rounded-xl border border-border p-3">
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Uno sketch</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white"
              onClick={() => {
                props.setBlinkDelay(400);
                props.setLedMode("auto");
                props.setTxFlashUntil(Date.now() + 900);
                props.setLedBlinkUntil(Date.now() + 1800);
                setUploadNote("Uploaded Blink (D13) · TX/RX synced");
              }}
            >
              Upload sketch
            </button>
            {(
              [
                ["auto", "L blink"],
                ["on", "L on"],
                ["off", "L off"],
              ] as const
            ).map(([val, text]) => (
              <button
                key={val}
                type="button"
                className={`rounded-lg border px-2 py-1 text-xs font-semibold ${props.ledMode === val ? "border-foreground bg-foreground text-background" : "border-input hover:border-foreground"}`}
                onClick={() => props.setLedMode(val)}
              >
                {text}
              </button>
            ))}
          </div>
          <Slider label="Blink delay" value={props.blinkDelay} min={100} max={1200} unit="ms" onChange={(v) => { props.setBlinkDelay(v); props.setLedMode("auto"); }} />
          {uploadNote ? <p className="mt-2 font-mono text-[11px] text-primary">{uploadNote}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

function Hold({ label, onHold, onRelease }: { label: string; onHold: () => void; onRelease: () => void }) {
  return (
    <button
      type="button"
      className="rounded-lg border border-input bg-secondary px-2 py-2 text-xs font-semibold hover:border-foreground active:bg-primary active:text-white"
      onMouseDown={onHold}
      onMouseUp={onRelease}
      onMouseLeave={onRelease}
      onTouchStart={onHold}
      onTouchEnd={onRelease}
    >
      {label}
    </button>
  );
}

function AssemblePanel(props: Parameters<typeof ModePanel>[0]) {
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="font-mono text-2xl font-bold">{props.assemble} / {ASSEMBLE_STEPS.length}</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
          <div className="h-full bg-primary transition-all" style={{ width: `${(props.assemble / ASSEMBLE_STEPS.length) * 100}%` }} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => props.setAssemble((value) => Math.max(0, value - 1))}>Back</button>
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => props.setAssemble(0)}>Start</button>
        <button type="button" className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white" onClick={() => props.setAssemble((value) => Math.min(ASSEMBLE_STEPS.length, value + 1))}>Next</button>
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => {
          props.setMachine("rover");
          props.setAssemble(0);
          if (timer.current) window.clearInterval(timer.current);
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
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => props.setAssemble(ASSEMBLE_STEPS.length)}>Show finished</button>
      </div>
      <ol className="mt-3 max-h-56 space-y-1 overflow-y-auto text-xs">
        {ASSEMBLE_STEPS.map((step) => (
          <li key={step.n}>
            <button
              type="button"
              className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left ${
                step.n === props.assemble
                  ? "border-primary text-foreground"
                  : step.n < props.assemble
                    ? "border-border text-foreground"
                    : "border-transparent text-muted-foreground hover:border-border"
              }`}
              onClick={() => props.setAssemble(step.n)}
            >
              <span className={`grid size-5 shrink-0 place-items-center rounded font-mono text-[10px] font-bold ${step.n <= props.assemble ? "bg-foreground text-background" : "border border-input"}`}>{step.n}</span>
              <span>{step.title}</span>
            </button>
          </li>
        ))}
      </ol>
      {props.assemble > 0 ? <p className="mt-2 rounded-lg border border-border bg-card p-2 text-xs text-muted-foreground">{ASSEMBLE_STEPS[props.assemble - 1]?.note}</p> : null}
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
      <div className="flex flex-wrap gap-1.5">
        {WIRE_MISSIONS.map((item) => (
          <button key={item.id} type="button" className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${missionId === item.id ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => { setMissionId(item.id); setWires({}); setTip(""); setRan(""); }}>{item.title}</button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{mission.goal}</p>
      <WireCanvas
        parts={mission.need.map((item) => item.part)}
        pins={[...BOARD_PINS]}
        wires={wires}
        pending={pending}
        onPart={setPending}
        onPin={(pin) => {
          if (!pending) return;
          const need = mission.need.find((item) => item.part === pending);
          if (need && "pwm" in need && need.pwm && !PWM_PINS.has(pin)) {
            setTip(`${pending} needs a PWM pin such as D9 or D3.`);
            return;
          }
          setWires((current) => ({ ...current, [pending]: pin }));
          setPending(null);
          setTip("");
        }}
      />
      <p className="mt-2 text-xs text-muted-foreground">{pending ? `Now click a board pin for ${pending}.` : "Click a component pin, then a board pin."}</p>
      {tip ? <p className="mt-2 text-xs font-medium text-destructive">{tip}</p> : null}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button type="button" className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-white" onClick={() => {
          const ok = mission.need.every((item) => wires[item.part] === item.board);
          setRan(ok ? "Mission passed. The 3D machine can run." : "A wire is missing or on the wrong pin.");
          if (ok && mission.id === "servo") props.setJoints((c) => ({ ...c, base: 30 }));
        }}>Run</button>
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => setWires(Object.fromEntries(mission.need.map((item) => [item.part, item.board])))}>Wire it for me</button>
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => { setWires({}); setRan(""); }}>Clear</button>
      </div>
      {ran ? <p className="mt-2 text-xs font-medium">{ran}</p> : null}
    </div>
  );
}

function CodePanel(props: Parameters<typeof ModePanel>[0]) {
  const [tab, setTab] = useState<"script" | "arduino">("script");
  const [script, setScript] = useState(CODE_PRESETS["Wave hello"]);
  const [sketch, setSketch] = useState("Servo sweep");
  const [log, setLog] = useState("Ready.");
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const runIdRef = useRef(0);
  useEffect(() => () => { runIdRef.current += 1; }, []);

  async function run() {
    const myRun = ++runIdRef.current;
    props.setMachine("rover");
    props.setSweep(false);
    const lines = expandScriptLines(script);
    let loggedDistance = false;
    for (let index = 0; index < lines.length; index += 1) {
      if (runIdRef.current !== myRun) return;
      setActiveLine(index);
      const call = lines[index];
      const nums = call.match(/\d+/g)?.map(Number) || [];
      const firstNum = nums[0] ?? 0;
      const durMs = nums.length > 1 ? Math.min(nums[nums.length - 1], 1400) : 340;
      if (call.startsWith("base")) {
        props.setSweep(false);
        props.setJoints((c) => ({ ...c, base: firstNum }));
      } else if (call.startsWith("shoulder")) {
        props.setJoints((c) => ({ ...c, shoulder: firstNum }));
      } else if (call.startsWith("elbow")) {
        props.setJoints((c) => ({ ...c, elbow: firstNum }));
      } else if (call.startsWith("wrist")) {
        props.setJoints((c) => ({ ...c, wrist: firstNum }));
      } else if (call.startsWith("grip")) {
        props.setJoints((c) => ({ ...c, grip: call.includes("open") ? 80 : call.includes("close") ? 10 : firstNum }));
      } else if (call.startsWith("home")) {
        props.setSweep(false);
        props.setJoints((c) => ({ ...c, base: 90, shoulder: 75, elbow: 120, wrist: 100 }));
      } else if (call.startsWith("sweep")) {
        props.setSweep(!call.includes("off"));
      } else if (call.startsWith("led")) {
        props.setLedMode(call.includes("off") ? "off" : call.includes("blink") ? "auto" : "on");
        if (call.includes("blink")) props.setLedBlinkUntil(Date.now() + 2000);
      } else if (call.startsWith("blink")) {
        props.setLedMode("auto");
        const ms = firstNum > 20 ? Math.min(firstNum, 4000) : Math.max(400, (firstNum || 2) * 1000);
        props.setLedBlinkUntil(Date.now() + ms);
      } else if (call.startsWith("ping")) {
        props.setSonarPing(true);
      } else if (call.startsWith("drive")) {
        props.setDrive(call.includes("back") ? -1 : 1);
        await new Promise((resolve) => setTimeout(resolve, durMs));
        props.setDrive(0);
        continue;
      } else if (call.startsWith("turn")) {
        props.setTurn(call.includes("right") ? -1 : 1);
        await new Promise((resolve) => setTimeout(resolve, durMs));
        props.setTurn(0);
        continue;
      } else if (call.startsWith("print")) {
        props.setSonarPing(true);
        loggedDistance = true;
        setLog(`distance ${props.wallCm.toFixed(1)} cm`);
      }
      if (call.startsWith("wait")) {
        await new Promise((resolve) => setTimeout(resolve, Math.min(firstNum || 300, 1400)));
      } else {
        await new Promise((resolve) => setTimeout(resolve, 280));
      }
    }
    if (runIdRef.current !== myRun) return;
    props.setDrive(0);
    props.setTurn(0);
    setActiveLine(null);
    if (!loggedDistance) setLog("Script finished.");
  }
  return (
    <div>
      <div className="flex gap-1.5">
        <button type="button" className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${tab === "script" ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => setTab("script")}>Lab script</button>
        <button type="button" className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${tab === "arduino" ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => setTab("arduino")}>Arduino C++</button>
      </div>
      {tab === "script" ? (
        <>
          <div className="mt-2 flex flex-wrap gap-1">
            {Object.keys(CODE_PRESETS).map((name) => <button key={name} type="button" className="rounded-lg border border-input px-2 py-1 text-xs font-medium hover:border-foreground" onClick={() => setScript(CODE_PRESETS[name])}>{name}</button>)}
          </div>
          <CodeEditor value={script} onChange={setScript} activeLine={activeLine} />
          <button type="button" className="mt-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white" onClick={() => void run()}>Run on robot</button>
        </>
      ) : (
        <>
          <div className="mt-2 flex flex-wrap gap-1">
            {Object.keys(ARDUINO_SKETCHES).map((name) => <button key={name} type="button" className={`rounded-lg border px-2 py-1 text-xs font-medium ${sketch === name ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => setSketch(name)}>{name}</button>)}
          </div>
          <pre className="mt-2 max-h-40 overflow-auto rounded-xl border border-border bg-[#050505] p-2.5 font-mono text-[11px] text-white">{ARDUINO_SKETCHES[sketch]}</pre>
          <div className="mt-2 flex gap-2">
            <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => void navigator.clipboard.writeText(ARDUINO_SKETCHES[sketch])}>Copy</button>
            <button
              type="button"
              className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold"
              onClick={() => {
                props.setMachine("rover");
                props.setTxFlashUntil(Date.now() + 800);
                if (sketch === "Servo sweep") {
                  props.setSonarPing(false);
                  props.setSweep(true);
                } else if (sketch === "Read distance") {
                  props.setSweep(false);
                  props.setSonarPing(true);
                  setLog(`Serial: ${props.wallCm.toFixed(1)} cm`);
                } else {
                  props.setSweep(false);
                  props.setSonarPing(false);
                  props.setDrive(1);
                  window.setTimeout(() => props.setDrive(0), 650);
                }
              }}
            >
              Show on robot
            </button>
          </div>
        </>
      )}
      <p className="mt-2 font-mono text-xs text-muted-foreground">{log}</p>
    </div>
  );
}

function SensorsPanel({
  wallCm,
  setWallCm,
  setSonarPing,
  sweep,
  setSweep,
  setMachine,
  setJoints,
}: {
  wallCm: number;
  setWallCm: (v: number) => void;
  setSonarPing: (v: boolean) => void;
  sweep: boolean;
  setSweep: (v: boolean) => void;
  setMachine: (id: MachineId) => void;
  setJoints: (value: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)) => void;
}) {
  const [kind, setKind] = useState<"distance" | "servo" | "battery">("distance");
  const [pulse, setPulse] = useState(1500);
  const [mah, setMah] = useState(2500);
  const [ma, setMa] = useState(800);
  const echo = Math.round((wallCm * 2) / 0.0343);
  const angle = Math.round(((pulse - 1000) / 1000) * 180);
  const duty = ((pulse / 20000) * 100).toFixed(1);
  const hours = (0.8 * mah) / ma;
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {([["distance", "Distance"], ["servo", "Servo PWM"], ["battery", "Battery"]] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${kind === id ? "border-foreground bg-foreground text-background" : "border-input"}`}
            onClick={() => {
              setKind(id);
              setSonarPing(id === "distance");
              if (id !== "servo") setSweep(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {kind === "distance" ? (
        <>
          <Slider label="Wall" value={wallCm} min={2} max={400} unit="cm" onChange={(v) => { setWallCm(v); setMachine("rover"); setSonarPing(true); }} />
          <p className="mt-1 font-mono text-xs">Echo {echo} µs · reads {wallCm.toFixed(1)} cm</p>
          <Scope kind="echo" value={echo} />
          <button type="button" className="mt-2 rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-white" onClick={() => { setMachine("rover"); setSonarPing(true); }}>Ping in 3D</button>
        </>
      ) : null}
      {kind === "servo" ? (
        <>
          <Slider label="Pulse" value={pulse} min={1000} max={2000} unit="µs" onChange={(v) => { setPulse(v); setSweep(false); setMachine("rover"); setJoints((c) => ({ ...c, base: Math.round(((v - 1000) / 1000) * 180) })); }} />
          <p className="mt-1 font-mono text-xs">Angle {angle}° · duty {duty}%</p>
          <Scope kind="pwm" value={pulse} />
          <button
            type="button"
            aria-pressed={sweep}
            className={`mt-2 rounded-lg border px-3 py-1 text-xs font-semibold ${sweep ? "border-primary bg-primary text-white" : "border-input hover:border-foreground"}`}
            onClick={() => { setMachine("rover"); setSweep(!sweep); }}
          >
            {sweep ? "Stop sweep" : "Servo sweep"}
          </button>
        </>
      ) : null}
      {kind === "battery" ? (
        <>
          <Slider label="Capacity" value={mah} min={500} max={6000} unit="mAh" onChange={setMah} />
          <Slider label="Current" value={ma} min={100} max={3000} unit="mA" onChange={setMa} />
          <p className="mt-1 font-mono text-xs">Runtime {hours.toFixed(2)} h at 80% · pack 7.4 V</p>
        </>
      ) : null}
    </div>
  );
}

function SchemPanel({ setJoints, setMachine }: { setJoints: Parameters<typeof ModePanel>[0]["setJoints"]; setMachine: (id: MachineId) => void }) {
  const [diagram, setDiagram] = useState("PID control loop");
  const [kp, setKp] = useState(1.2);
  const [ki, setKi] = useState(0.2);
  const [kd, setKd] = useState(0.1);
  const [target, setTarget] = useState({ x: 0.4, y: 0.25 });
  const [inspect, setInspect] = useState("Click a block to inspect it.");
  const diagrams = ["System block diagram", "H-bridge motor driver", "Sensor wiring", "Power distribution", "Board pinout", "PID control loop", "Arm kinematics", "Vision-language-action pipeline", "6-axis arm kinematics", "Sim-to-real loop"];
  const l1 = 0.5;
  const l2 = 0.4;
  const d = Math.min(l1 + l2 - 0.01, Math.hypot(target.x, target.y));
  const elbow = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
  const shoulder = Math.atan2(target.y, target.x) + Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const response = stepResponse(kp, ki, kd, 1);
  return (
    <div>
      <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto">
        {diagrams.map((item) => <button key={item} type="button" className={`rounded-lg border px-2 py-1 text-xs font-medium ${diagram === item ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => setDiagram(item)}>{item}</button>)}
      </div>
      <p className="mt-3 text-sm font-semibold">{diagram}</p>
      <SchematicBoard
        name={diagram}
        kp={kp}
        ki={ki}
        kd={kd}
        target={target}
        onInspect={setInspect}
        onTarget={(next) => {
          setTarget(next);
          const reach = Math.min(0.89, Math.hypot(next.x, next.y));
          const elbowAngle = Math.acos(Math.max(-1, Math.min(1, (0.25 + 0.16 - reach * reach) / (2 * 0.5 * 0.4))));
          const shoulderAngle = Math.atan2(next.y, next.x) + Math.acos(Math.max(-1, Math.min(1, (0.25 + reach * reach - 0.16) / (2 * 0.5 * reach))));
          setMachine("arm");
          setJoints((current) => ({ ...current, j2: (shoulderAngle * 180) / Math.PI, j3: (elbowAngle * 180) / Math.PI }));
        }}
      />
      <p className="mt-2 text-xs text-muted-foreground">{inspect}</p>
      {diagram === "PID control loop" ? (
        <>
          <Slider label="Kp" value={Math.round(kp * 10)} min={0} max={40} display={kp.toFixed(1)} onChange={(value) => setKp(value / 10)} />
          <Slider label="Ki" value={Math.round(ki * 100)} min={0} max={80} display={ki.toFixed(2)} onChange={(value) => setKi(value / 100)} />
          <Slider label="Kd" value={Math.round(kd * 100)} min={0} max={80} display={kd.toFixed(2)} onChange={(value) => setKd(value / 100)} />
          <div className="mt-2 flex flex-wrap gap-1">
            <button type="button" className="rounded-lg border border-input px-2 py-1 text-xs font-medium" onClick={() => { setKp(0.6); setKi(0); setKd(0); }}>P only</button>
            <button type="button" className="rounded-lg border border-input px-2 py-1 text-xs font-medium" onClick={() => { setKp(6); setKi(0); setKd(0); }}>Too much P</button>
            <button type="button" className="rounded-lg border border-input px-2 py-1 text-xs font-medium" onClick={() => { setKp(1.4); setKi(0); setKd(0.4); }}>PD</button>
            <button type="button" className="rounded-lg border border-input px-2 py-1 text-xs font-medium" onClick={() => { setKp(1.8); setKi(0.3); setKd(0.2); }}>Tuned PID</button>
          </div>
          <ResponseChart points={response.points} setpoint={1} />
        </>
      ) : null}
      {diagram === "Arm kinematics" ? (
        <>
          <Slider label="Target x" value={Math.round(target.x * 100)} min={10} max={80} unit="cm" onChange={(value) => {
            const next = { ...target, x: value / 100 };
            setTarget(next);
            setMachine("arm");
            setJoints((c) => ({ ...c, j2: (shoulder * 180) / Math.PI, j3: (elbow * 180) / Math.PI }));
          }} />
          <Slider label="Target y" value={Math.round(target.y * 100)} min={5} max={60} unit="cm" onChange={(value) => setTarget((current) => ({ ...current, y: value / 100 }))} />
          <button type="button" className="mt-2 rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => { setMachine("arm"); setJoints((c) => ({ ...c, j2: (shoulder * 180) / Math.PI, j3: (elbow * 180) / Math.PI })); }}>Send to the 3D arm</button>
        </>
      ) : null}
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
  const [kind, setKind] = useState<"ohm" | "led" | "gear" | "torque" | "battery" | "divider" | "wheel">("ohm");
  const ledR = (v - vf) / (ma / 1000);
  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap gap-1">
        {([["ohm", "Ohm"], ["led", "LED"], ["gear", "Gear"], ["torque", "Torque"], ["battery", "Battery"], ["divider", "Divider"], ["wheel", "Wheel"]] as const).map(([id, label]) => (
          <button key={id} type="button" className={`rounded-lg border px-2 py-1 text-xs font-semibold ${kind === id ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => setKind(id)}>{label}</button>
        ))}
      </div>
      {kind === "ohm" ? <><Slider label="Voltage" value={v} min={1} max={12} unit="V" onChange={setV} /><Slider label="Resistance" value={r} min={10} max={1000} unit="Ω" onChange={setR} /><p className="font-mono">Current {((v / r) * 1000).toFixed(1)} mA · power {((v * v) / r).toFixed(2)} W</p></> : null}
      {kind === "led" ? <><Slider label="Supply" value={v} min={1} max={12} unit="V" onChange={setV} /><Slider label="LED Vf" value={Math.round(vf * 10)} min={15} max={35} display={`${vf.toFixed(1)} V`} onChange={(value) => setVf(value / 10)} /><Slider label="LED current" value={ma} min={5} max={20} unit="mA" onChange={setMa} /><p className="font-mono">LED resistor {ledR.toFixed(0)} Ω</p></> : null}
      {kind === "gear" ? <><Slider label="Gear ratio" value={ratio} min={1} max={100} onChange={setRatio} /><Slider label="Motor" value={rpm} min={20} max={400} unit="rpm" onChange={setRpm} /><p className="font-mono">Output {(rpm / ratio).toFixed(1)} rpm</p></> : null}
      {kind === "torque" ? <><Slider label="Load" value={force} min={1} max={20} unit="N" onChange={setForce} /><Slider label="Arm" value={arm} min={1} max={20} unit="cm" onChange={setArm} /><p className="font-mono">Torque {((force * arm) / 100).toFixed(2)} N·m</p></> : null}
      {kind === "battery" ? <><Slider label="Cells" value={cells} min={1} max={6} onChange={setCells} /><Slider label="Capacity" value={mah} min={500} max={6000} unit="mAh" onChange={setMah} /><Slider label="Draw" value={draw} min={1} max={40} unit="A" onChange={setDraw} /><p className="font-mono">{(cells * 3.7).toFixed(1)} V · runtime {(((0.8 * mah) / (draw * 1000)) * 60).toFixed(1)} min</p></> : null}
      {kind === "divider" ? <><Slider label="Voltage" value={v} min={1} max={12} unit="V" onChange={setV} /><Slider label="R1" value={r1} min={100} max={10000} unit="Ω" onChange={setR1} /><Slider label="R2" value={r2} min={100} max={10000} unit="Ω" onChange={setR2} /><p className="font-mono">Divider out {((v * r2) / (r1 + r2)).toFixed(2)} V</p></> : null}
      {kind === "wheel" ? <><Slider label="Wheel" value={wheelRpm} min={10} max={300} unit="rpm" onChange={setWheelRpm} /><p className="font-mono">Wheel speed {((wheelRpm * 2 * Math.PI * radius) / 60).toFixed(2)} m/s at r {radius} m</p><button type="button" className="text-xs font-medium text-primary hover:underline" onClick={() => setRadius(0.05)}>Use 50 mm radius</button></> : null}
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
        <button type="button" className={`rounded-lg border px-2 py-1 text-xs font-semibold ${filter === "all" ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => setFilter("all")}>All {LAB_PARTS.length}</button>
        {MACHINES.map((item) => <button key={item.id} type="button" className={`rounded-lg border px-2 py-1 text-xs font-semibold ${filter === item.id ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => setFilter(item.id)}>{item.label}</button>)}
      </div>
      <ul className="mt-2 max-h-72 space-y-2 overflow-y-auto">
        {list.map((part) => (
          <li key={part.id} className="rounded-xl border border-border bg-card p-2.5">
            <button type="button" className="w-full text-left text-xs" onClick={() => setFlipped(flipped === part.id ? null : part.id)}>
              <span className="font-semibold text-foreground">{part.name}</span>
              <span className="mt-0.5 block text-muted-foreground">{flipped === part.id ? `${part.fn} ${part.spec}` : part.category}</span>
            </button>
            <button type="button" className="mt-1.5 text-xs font-medium text-primary hover:underline" onClick={() => { setMachine(part.machine); setSelected(part.id); }}>Show in 3D</button>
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
  const [elapsed, setElapsed] = useState(0);
  const [note, setNote] = useState("Click the named part on the 3D machine.");
  const target = pool[round % pool.length];
  useEffect(() => {
    const id = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    setMachine(target.machine);
  }, [target.machine, setMachine]);
  useEffect(() => {
    const onFind = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (round >= 8) return;
      if (id === target.id) {
        setScore((value) => value + 1);
        setRound((value) => value + 1);
        setHighlight(null);
        setNote("Found it.");
      } else {
        setNote("That is a different part. Keep looking.");
      }
    };
    window.addEventListener("lab-find", onFind);
    return () => window.removeEventListener("lab-find", onFind);
  }, [round, target.id, setHighlight]);
  return (
    <div>
      <p className="font-mono text-xs text-muted-foreground">Round {Math.min(round + 1, 8)} / 8 · score {score} · {elapsed} s</p>
      <div className="mt-2 rounded-xl border-2 border-primary bg-card p-3 text-center">
        <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">Click the</span>
        <b className="text-base">{round >= 8 ? "Round complete" : target.name}</b>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{note}</p>
      <div className="mt-2 flex gap-2">
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => { setMachine(target.machine); setHighlight(target.id); }}>Hint</button>
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => setRound((value) => Math.min(8, value + 1))}>Skip</button>
      </div>
    </div>
  );
}

function QuizPanel({ progress, setProgress }: { progress: Progress; setProgress: (value: Progress | ((current: Progress) => Progress)) => void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const item = QUIZ[index];
  return (
    <div>
      <p className="text-sm font-semibold">{item.q}</p>
      <div className="mt-2 space-y-1.5">
        {item.choices.map((choice, choiceIndex) => (
          <button
            key={choice}
            type="button"
            className={`block w-full rounded-xl border px-3 py-2 text-left text-xs font-medium ${
              picked === choiceIndex
                ? choiceIndex === item.a
                  ? "border-[#2ec27e] bg-[#2ec27e]/15"
                  : "border-destructive bg-destructive/15"
                : "border-input hover:border-foreground"
            }`}
            onClick={() => {
              setPicked(choiceIndex);
              if (choiceIndex === item.a) setProgress((current) => ({ ...current, quiz: Math.max(current.quiz, index + 1) }));
            }}
          >
            {choice}
          </button>
        ))}
      </div>
      {picked != null ? <p className="mt-2 text-xs text-muted-foreground">{picked === item.a ? "Correct. " : "Not that one. "}{item.why}</p> : <p className="mt-2 text-xs text-muted-foreground">Pick an answer before continuing.</p>}
      <button type="button" className="mt-2 rounded-lg border border-input px-2.5 py-1 text-xs font-semibold disabled:opacity-40" disabled={picked == null} onClick={() => { setIndex((value) => Math.min(QUIZ.length - 1, value + 1)); setPicked(null); }}>Next</button>
      <p className="mt-2 font-mono text-xs text-muted-foreground">Question {index + 1} / {QUIZ.length} · saved score {progress.quiz} / 12</p>
    </div>
  );
}

function ComparePanel({ setHighlight, setMachine }: { setHighlight: (id: string | null) => void; setMachine: (id: MachineId) => void }) {
  const [kind, setKind] = useState<"motors" | "sensors" | "boards">("motors");
  const [picked, setPicked] = useState<string | null>(null);
  const columns = {
    motors: [
      { name: "DC gear motor", use: "Wheels", power: "Driver + battery", control: "PWM speed", part: "motors", machine: "rover" as const },
      { name: "Hobby servo", use: "Arm joints", power: "5 V", control: "Pulse angle", part: "baseServo", machine: "rover" as const },
      { name: "Stepper", use: "Open-loop axes", power: "Driver", control: "Step pulses", part: "j2", machine: "arm" as const },
      { name: "Brushless", use: "Drone lift", power: "ESC", control: "Throttle", part: "m1", machine: "drone" as const },
    ],
    sensors: [
      { name: "Ultrasonic", use: "2–400 cm", power: "5 V", control: "Echo time", part: "sonar", machine: "rover" as const },
      { name: "IR distance", use: "Short range", power: "5 V", control: "Analog volts", part: "sonar", machine: "rover" as const },
      { name: "IMU", use: "Tilt and yaw", power: "3.3 V", control: "I2C", part: "imu", machine: "rover" as const },
      { name: "Camera", use: "Images", power: "5 V", control: "Frames", part: "droneCam", machine: "drone" as const },
    ],
    boards: [
      { name: "Microcontroller", use: "Pins and PWM", power: "USB or 7–12 V", control: "Sketch", part: "mcu", machine: "board" as const },
      { name: "Flight controller", use: "Attitude loop", power: "Battery", control: "PX4", part: "fc", machine: "drone" as const },
      { name: "Onboard computer", use: "Gait and ROS 2", power: "Pack", control: "Linux", part: "dogCompute", machine: "dog" as const },
      { name: "Rover controller", use: "Sensors and servos", power: "5 V rail", control: "Sketch", part: "controller", machine: "rover" as const },
    ],
  }[kind];
  return (
    <div>
      <div className="flex gap-1">
        {(["motors", "sensors", "boards"] as const).map((item) => <button key={item} type="button" className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${kind === item ? "border-foreground bg-foreground text-background" : "border-input"}`} onClick={() => { setKind(item); setPicked(null); }}>{item}</button>)}
      </div>
      <div className="mt-2 max-w-full overflow-x-auto rounded-xl border border-border">
        <table className="data-table min-w-[520px]">
          <thead>
            <tr><th>Attribute</th>{columns.map((column) => <th key={column.name}><button type="button" className={picked === column.name ? "font-semibold text-primary" : ""} onClick={() => { setPicked(column.name); setMachine(column.machine); setHighlight(column.part); }}>{column.name}</button></th>)}</tr>
          </thead>
          <tbody>
            {(["use", "power", "control"] as const).map((row) => (
              <tr key={row}><th className="capitalize">{row}</th>{columns.map((column) => <td key={column.name} className={picked === column.name ? "bg-secondary" : ""}>{column[row]}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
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
    <section id="control-labs" className="mt-12">
      <h2 className="text-2xl">Interactive control labs</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button id="vla" type="button" className={`rounded-xl border px-3 py-1.5 text-sm font-medium ${tab === "vla" ? "border-foreground bg-foreground text-background" : "border-border bg-card"}`} onClick={() => setTab("vla")}>VLA Sandbox</button>
        <button type="button" className={`rounded-xl border px-3 py-1.5 text-sm font-medium ${tab === "pid" ? "border-foreground bg-foreground text-background" : "border-border bg-card"}`} onClick={() => setTab("pid")}>PID Tuner</button>
        <button id="sim" type="button" className={`rounded-xl border px-3 py-1.5 text-sm font-medium ${tab === "sim" ? "border-foreground bg-foreground text-background" : "border-border bg-card"}`} onClick={() => setTab("sim")}>Sim-to-Real Lab</button>
      </div>
      <div className="float-card mt-4 p-5">
        {tab === "vla" ? <VlaLab instruction={instruction} setInstruction={setInstruction} plan={plan} setPlan={setPlan} setJoints={setJoints} /> : null}
        {tab === "pid" ? <PidLab kp={kp} setKp={setKp} setJoints={setJoints} reduced={reduced} /> : null}
        {tab === "sim" ? (
          <SimLab friction={friction} setFriction={setFriction} latency={latency} setLatency={setLatency} backlash={backlash} setBacklash={setBacklash} payload={payload} setPayload={setPayload} randomize={randomize} setRandomize={setRandomize} metrics={metrics} />
        ) : null}
      </div>
    </section>
  );
}

function VlaLab({ instruction, setInstruction, plan, setPlan, setJoints }: { instruction: string; setInstruction: (value: string) => void; plan: string[]; setPlan: (value: string[]) => void; setJoints: (value: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)) => void }) {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const presets = ["Pick red cube", "Pick blue cube", "Stack the cubes", "Drop in the bin"];
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setStep((value) => value + 1), 500);
    return () => window.clearInterval(id);
  }, [playing]);
  const tokens = [
    ["look", "0.00", "0.00", "0.04", "0", "0", "0", "open"],
    ["reach", "0.08", "0.00", "-0.03", "0", "0.1", "0", "open"],
    ["grasp", "0.02", "0.00", "-0.04", "0", "0", "0", "close"],
    ["lift", "0.00", "0.00", "0.06", "0", "0", "0", "close"],
  ];
  return (
    <div>
      <p className="text-sm text-muted-foreground">Browser simulation, not a trained vision-language-action model. The page parses the instruction, writes a short plan, and moves the 3D arm with inverse kinematics.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((item) => <button key={item} type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-medium" onClick={() => setInstruction(item)}>{item}</button>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <input className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-sm" value={instruction} onChange={(event) => setInstruction(event.target.value)} />
        <button type="button" className="rounded-xl bg-primary px-4 text-sm font-medium text-white" onClick={() => {
          const text = instruction.toLowerCase();
          const next = text.includes("stack") ? ["look", "grasp", "lift", "stack"] : text.includes("bin") ? ["look", "grasp", "carry", "drop"] : ["look", "reach", "grasp", "lift"];
          setPlan(next);
          setPlaying(true);
          setStep(0);
          setJoints((c) => ({ ...c, j2: 50, j3: 120, j5: 80 }));
        }}>Run instruction</button>
        <button type="button" className="rounded-xl border border-input px-3 text-sm" onClick={() => setPlaying((value) => !value)}>{playing ? "Pause" : "Play"}</button>
        <button type="button" className="rounded-xl border border-input px-3 text-sm" onClick={() => { setPlaying(false); setStep(0); setPlan([]); }}>Reset</button>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <VlaWorkspace instruction={instruction} playing={playing} step={step} />
        <div>
          <p className="text-sm font-medium">Vision → language → action</p>
          <ol className="mt-2 list-decimal pl-5 text-sm">{(plan.length ? plan : ["look", "reach", "grasp", "lift"]).map((item) => <li key={item}>{item}</li>)}</ol>
        </div>
      </div>
      <div className="mt-3 overflow-x-auto rounded-xl border border-border">
        <table className="data-table">
          <thead><tr><th>Step</th><th>dx</th><th>dy</th><th>dz</th><th>rx</th><th>ry</th><th>rz</th><th>grip</th></tr></thead>
          <tbody>{tokens.map((row) => <tr key={row[0]}>{row.map((cell, ci) => <td key={`${row[0]}-${ci}`}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function PidLab({ kp, setKp, setJoints, reduced }: { kp: number; setKp: (value: number) => void; setJoints: (value: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)) => void; reduced: boolean }) {
  const [ki, setKi] = useState(0.2);
  const [kd, setKd] = useState(0.15);
  const [setpoint, setSetpoint] = useState(1);
  const response = stepResponse(kp, ki, kd, setpoint);
  useEffect(() => {
    const latest = stepResponse(kp, ki, kd, setpoint);
    const angle = 40 + latest.points[latest.points.length - 1] * 50;
    setJoints((current) => ({ ...current, j2: angle }));
  }, [kp, ki, kd, setpoint, setJoints]);
  return (
    <div>
      <Slider label="Kp" value={Math.round(kp * 10)} min={0} max={60} display={kp.toFixed(1)} onChange={(value) => setKp(value / 10)} />
      <Slider label="Ki" value={Math.round(ki * 100)} min={0} max={80} display={ki.toFixed(2)} onChange={(value) => setKi(value / 100)} />
      <Slider label="Kd" value={Math.round(kd * 100)} min={0} max={80} display={kd.toFixed(2)} onChange={(value) => setKd(value / 100)} />
      <Slider label="Setpoint" value={Math.round(setpoint * 100)} min={20} max={140} display={setpoint.toFixed(2)} onChange={(value) => setSetpoint(value / 100)} />
      <ResponseChart points={response.points} setpoint={setpoint} />
      <p className="mt-2 font-mono text-xs">Overshoot {response.overshoot.toFixed(1)}% · settling {response.settle.toFixed(2)} s · steady-state error {response.steady.toFixed(3)} · current error {response.current.toFixed(3)}</p>
      <div className="mt-3 h-3 rounded-full bg-secondary"><div className="h-3 rounded-full bg-primary" style={{ width: `${Math.min(100, ((response.points.at(-1) || 0) / Math.max(setpoint, 0.1)) * 70)}%`, transitionDuration: reduced ? "0ms" : "400ms" }} /></div>
    </div>
  );
}

function SimLab(props: {
  friction: number; setFriction: (value: number) => void;
  latency: number; setLatency: (value: number) => void;
  backlash: number; setBacklash: (value: number) => void;
  payload: number; setPayload: (value: number) => void;
  randomize: boolean; setRandomize: (value: boolean | ((current: boolean) => boolean)) => void;
  metrics: { success: number; track: number; tilt: number; slip: number };
}) {
  const episodes = useEpisodeChart(props.metrics.success);
  return (
    <div>
      <SimDogStage friction={props.friction} payload={props.payload} reduced={false} />
      <Slider label="Floor friction" value={props.friction * 100} min={10} max={100} unit="%" onChange={(value) => props.setFriction(value / 100)} />
      <Slider label="Camera latency" value={props.latency} min={0} max={120} unit="ms" onChange={props.setLatency} />
      <Slider label="Backlash" value={props.backlash} min={0} max={12} unit="°" onChange={props.setBacklash} />
      <Slider label="Payload" value={props.payload * 10} min={0} max={40} display={`${props.payload.toFixed(1)} kg`} onChange={(value) => props.setPayload(value / 10)} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => { props.setFriction(0.8); props.setLatency(10); props.setBacklash(1); props.setPayload(0.5); }}>Ideal</button>
        <button type="button" className="rounded-lg border border-input px-2.5 py-1 text-xs font-semibold" onClick={() => { props.setFriction(0.25); props.setLatency(80); props.setBacklash(8); props.setPayload(3); }}>Harsh</button>
        <button type="button" className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${props.randomize ? "border-primary text-primary" : "border-input"}`} onClick={() => props.setRandomize((value) => !value)}>{props.randomize ? "Domain randomization on" : "Domain randomization off"}</button>
      </div>
      <p className="mt-3 font-mono text-xs">20 episodes · success {(props.metrics.success * 100).toFixed(0)}% · tracking error {props.metrics.track.toFixed(3)} · tilt {props.metrics.tilt.toFixed(1)}° · foot slip {props.metrics.slip.toFixed(3)}</p>
      <div className="mt-2 flex h-16 items-end gap-1">
        {episodes.map((value, index) => <div key={index} className="flex-1 rounded-t bg-primary" style={{ height: `${value * 100}%` }} title={`Episode ${index + 1}`} />)}
      </div>
    </div>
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
    <section id="build-labs" className="mt-12">
      <h2 className="text-2xl">Build and compare labs</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="float-card p-5">
          <h3 className="text-lg">Robot compare</h3>
          <div className="mt-3 flex gap-2">
            <select value={left} onChange={(event) => setLeft(event.target.value)} className="h-10 border border-border px-3 text-sm">{PLATFORMS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <select value={right} onChange={(event) => setRight(event.target.value)} className="h-10 border border-border px-3 text-sm">{PLATFORMS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </div>
          <div className="mt-3 overflow-x-auto rounded-xl border border-border">
            <table className="data-table">
              <thead><tr><th>Attribute</th><th>{a.name}</th><th>{b.name}</th></tr></thead>
              <tbody>
                {([["dof", "Degrees of freedom"], ["payload", "Payload"], ["reach", "Reach"], ["weight", "Weight"], ["rate", "Control rate"], ["actuator", "Actuator"]] as const).map(([key, label]) => (
                  <tr key={key}><th>{label}</th><td>{a[key]}</td><td>{b[key]}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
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
              </li>
            ))}
          </ul>
          <div className="mt-3 flex h-24 items-end gap-1" aria-label="Cost by part">
            {rows.map((item) => <div key={item.name} className="flex-1 rounded-t bg-primary" style={{ height: `${Math.max(8, (item.cost / Math.max(...rows.map((row) => row.cost), 1)) * 100)}%` }} title={`${item.name} $${item.cost}`} />)}
          </div>
          <p className="mt-3 font-mono text-xs">Total ${totals.cost} · {totals.mass} g · {totals.power} W peak</p>
          <button type="button" className="mt-2 rounded-lg border border-input px-3 py-1 text-xs font-semibold" onClick={() => { void navigator.clipboard.writeText(rows.map((item) => `${item.group}, ${item.name}, $${item.cost}`).join("\n")); setCopied(true); }}>Copy BOM</button>
          {copied ? <p className="mt-1 text-xs text-muted-foreground">BOM copied.</p> : null}
        </div>
      </div>
      <div className="float-card mt-4 p-5">
        <h3 className="text-lg">Quick-start commands</h3>
        <ul className="mt-3 grid min-w-0 gap-3 md:grid-cols-2">
          {QUICKSTARTS.map((item) => (
            <li key={item.name} className="min-w-0">
              <Link href={`/resources/${item.stack}`} className="text-sm font-medium text-primary hover:underline">{item.name}</Link>
              <ol className="mt-1 list-decimal pl-4 text-xs text-muted-foreground">{(QUICKSTART_STEPS[item.name] || []).map((step) => <li key={step}>{step}</li>)}</ol>
              <pre className="mt-1 max-w-full overflow-x-auto rounded-xl border border-border bg-[#050505] p-2.5 font-mono text-[11px] text-white">{item.cmd}</pre>
              <button type="button" className="mt-1 text-xs font-medium text-primary hover:underline" onClick={() => void navigator.clipboard.writeText(item.cmd)}>Copy</button>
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
      <h2 id="roadmap" className="text-2xl">Seven steps from zero to robot engineer</h2>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
        {ROADMAP.map((step) => (
          <li key={step.n}>
            <button type="button" className="float-card h-full w-full p-4 text-left transition-colors hover:border-foreground" onClick={() => jump(step.mode)}>
              <p className="font-mono text-xs font-bold text-primary">0{step.n}</p>
              <h3 className="mt-1 text-base">{step.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{step.detail}</p>
              <p className="mt-2 font-mono text-[11px] text-muted-foreground">{progress.lessons.length >= step.n ? "Reached" : "Open lab →"}</p>
            </button>
          </li>
        ))}
      </ol>
      <h2 id="lessons" className="mt-10 text-2xl">Fourteen lessons</h2>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {LESSONS.map((lesson) => (
          <li key={lesson.title} className="float-card p-4">
            <h3 className="text-base">{lesson.title}</h3>
            <p className="mt-1 font-mono text-xs text-primary">{lesson.formula}</p>
            <p className="mt-2 text-sm text-muted-foreground">{lesson.detail}</p>
            <button type="button" className="mt-3 text-sm font-medium text-primary hover:underline" onClick={() => { jump(lesson.jump); setProgress((current) => ({ ...current, lessons: current.lessons.includes(lesson.title) ? current.lessons : [...current.lessons, lesson.title] })); }}>Try it</button>
          </li>
        ))}
      </ul>
      <p className="mt-3 font-mono text-xs text-muted-foreground">Saved lessons: {progress.lessons.length} / 14</p>
      <section id="recipes" className="mt-10">
        <h2 className="text-2xl">Build recipes</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {labRecipes.map((recipe) => (
            <li key={recipe.id}>
              <Link href={`/lab/${recipe.id}`} className="float-card block p-4 transition-colors hover:border-foreground">
                <h3 className="text-base">{recipe.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{recipe.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm"><Link href="/library/modern-robotics" className="text-primary hover:underline">Modern Robotics</Link> · <Link href="/wiki/papers/landmark" className="text-primary hover:underline">Landmark papers</Link> · <Link href="/labs/ground" className="text-primary hover:underline">Domain 3D bays</Link></p>
      </section>
      <LabLibrary />
    </section>
  );
}

function LabLibrary() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [playing, setPlaying] = useState<string | null>(null);
  const items = LAB_LIBRARY.filter((item) => (kind === "all" || item.kind === kind) && `${item.title} ${item.topic}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <section id="lab-library" className="mt-10">
      <h2 className="text-2xl">Lab library</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <input className="h-10 rounded-xl border border-input bg-card px-3 text-sm" placeholder="Search videos, courses, docs" value={query} onChange={(event) => setQuery(event.target.value)} />
        {["all", "video", "course", "docs", "tool"].map((item) => <button key={item} type="button" className={`rounded-xl border px-3 py-1 text-sm font-medium ${kind === item ? "border-foreground bg-foreground text-background" : "border-border bg-card"}`} onClick={() => setKind(item)}>{item}</button>)}
      </div>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.title} className="float-card p-4">
            <p className="font-mono text-[11px] uppercase tracking-wide text-primary">{item.kind} · {item.topic}</p>
            <h3 className="mt-1 text-base">{item.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{item.source}</p>
            {"embed" in item ? <button type="button" className="mt-2 text-sm font-medium text-primary hover:underline" onClick={() => setPlaying(item.embed)}>Play</button> : <a className="mt-2 inline-block text-sm font-medium text-primary hover:underline" href={item.href} rel="noreferrer">{item.href}</a>}
          </li>
        ))}
      </ul>
      {playing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-3xl rounded-xl border border-border bg-background p-3">
            <iframe className="aspect-video w-full rounded-lg" src={`https://www.youtube.com/embed/${playing}`} title="Lab library video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            <button type="button" className="mt-2 rounded-lg border border-input px-3 py-1 text-sm font-medium" onClick={() => setPlaying(null)}>Close</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
