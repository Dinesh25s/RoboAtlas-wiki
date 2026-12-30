"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const WIRE_COLOR: Record<string, string> = {
  SIG: "#ff8a1f",
  "V+": "#e5383b",
  VCC: "#e5383b",
  GND: "#80868b",
  TRIG: "#1a73e8",
  ECHO: "#2ec27e",
  ENA: "#f5c518",
  IN1: "#4285f4",
  IN2: "#d8312c",
};

export function WireCanvas({
  parts,
  pins,
  wires,
  pending,
  onPart,
  onPin,
}: {
  parts: string[];
  pins: string[];
  wires: Record<string, string>;
  pending: string | null;
  onPart: (part: string) => void;
  onPin: (pin: string) => void;
}) {
  const partY = (index: number) => 58 + index * 48;
  const pinY = (index: number) => 52 + index * 24;
  return (
    <svg viewBox="0 0 640 340" className="mt-3 h-72 w-full rounded-xl border border-border bg-[#0b0b0b]" role="img" aria-label="Pin to pin wiring">
      <rect x="24" y="16" width="180" height="308" rx="10" fill="#141414" stroke="#262626" />
      <text x="40" y="36" fill="#9a9a9a" fontSize="12" fontWeight="600">COMPONENT</text>
      {parts.map((part, index) => (
        <g key={part} onClick={() => onPart(part)} className="cursor-pointer">
          <circle cx="180" cy={partY(index)} r="7" fill={pending === part ? "#1a73e8" : WIRE_COLOR[part] || "#e5e5e5"} stroke="#ffffff" strokeWidth={pending === part ? 2 : 0} />
          <text x="40" y={partY(index) + 4} fill="#ffffff" fontSize="12" fontFamily="monospace">{part}</text>
        </g>
      ))}
      <rect x="430" y="16" width="186" height="308" rx="10" fill="#0e4a50" stroke="#186971" />
      <text x="448" y="36" fill="#d8f0f2" fontSize="12" fontWeight="600">UNO PINOUT</text>
      {pins.map((pin, index) => (
        <g key={pin} onClick={() => onPin(pin)} className="cursor-pointer">
          <circle cx="450" cy={pinY(index)} r="6" fill="#ffffff" />
          <text x="466" y={pinY(index) + 4} fill="#ffffff" fontSize="12" fontFamily="monospace">{pin}</text>
        </g>
      ))}
      {Object.entries(wires).map(([part, pin]) => {
        const y1 = partY(parts.indexOf(part));
        const y2 = pinY(pins.indexOf(pin));
        if (parts.indexOf(part) < 0 || pins.indexOf(pin) < 0) return null;
        return <path key={part} d={`M180 ${y1} C 280 ${y1}, 340 ${y2}, 450 ${y2}`} fill="none" stroke={WIRE_COLOR[part] || "#1a73e8"} strokeWidth="3" strokeLinecap="round" />;
      })}
    </svg>
  );
}

export function CodeEditor({
  value,
  onChange,
  activeLine,
}: {
  value: string;
  onChange: (value: string) => void;
  activeLine: number | null;
}) {
  const lines = value.split("\n");
  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-border bg-[#050505] text-white">
      <div className="grid max-h-64 grid-cols-[2.2rem_1fr] overflow-auto font-mono text-[12px] leading-6">
        <div className="select-none border-r border-[#262626] bg-[#0b0b0b] py-2 text-right text-[#6b7280]">
          {lines.map((_, index) => (
            <div key={index} className={`px-2 ${activeLine === index ? "bg-[#1a73e8]/25 text-[#4285f4]" : ""}`}>{index + 1}</div>
          ))}
        </div>
        <div className="relative min-h-40">
          <pre className="pointer-events-none absolute inset-0 overflow-hidden p-2 font-mono text-[12px] leading-6" aria-hidden>
            {lines.map((line, index) => (
              <div key={index} className={activeLine === index ? "bg-[#1a73e8]/15" : ""}>{paint(line)}</div>
            ))}
          </pre>
          <textarea
            className="relative min-h-40 w-full resize-y bg-transparent p-2 font-mono text-[12px] leading-6 text-transparent caret-[#1a73e8] outline-none"
            spellCheck={false}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label="Lab script"
            readOnly={activeLine != null}
          />
        </div>
      </div>
    </div>
  );
}

function paint(line: string) {
  const parts = line.split(/(\b(?:base|shoulder|elbow|wrist|grip|home|drive|turn|wait|print|repeat|led)\b|\d+(?:\.\d+)?)/g);
  return parts.map((part, index) => {
    if (/^(base|shoulder|elbow|wrist|grip|home|drive|turn|wait|print|repeat|led)$/.test(part)) return <span key={index} className="text-[#4285f4]">{part}</span>;
    if (/^\d/.test(part)) return <span key={index} className="text-[#93c5fd]">{part}</span>;
    return <span key={index} className="text-[#e5e7eb]">{part}</span>;
  });
}

export function Scope({ kind, value }: { kind: "echo" | "pwm"; value: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    let raf = 0;
    const draw = () => {
      frame += 1;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#1c1c1c";
      for (let x = 0; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.strokeStyle = "#1a73e8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x += 2) {
        const t = (x + frame) / 18;
        let y = h * 0.72;
        if (kind === "echo") {
          const pulse = Math.sin(t) > 0.65 ? 1 : 0;
          const echoAt = 0.35 + Math.min(0.5, value / 800);
          y = pulse ? h * 0.28 : Math.abs((x % 160) / 160 - echoAt) < 0.04 ? h * 0.32 : h * 0.72;
        } else {
          const period = 80;
          const duty = Math.min(0.9, Math.max(0.08, value / 2000));
          y = (x % period) / period < duty * 0.2 ? h * 0.28 : h * 0.72;
        }
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [kind, value]);
  return <canvas ref={ref} width={420} height={120} className="mt-2 h-28 w-full rounded-xl border border-border" aria-label={kind === "echo" ? "Echo pulse scope" : "Servo PWM scope"} />;
}

export function SchematicBoard({
  name,
  kp,
  ki,
  kd,
  target,
  onInspect,
  onTarget,
}: {
  name: string;
  kp: number;
  ki: number;
  kd: number;
  target: { x: number; y: number };
  onInspect: (label: string) => void;
  onTarget?: (target: { x: number; y: number }) => void;
}) {
  if (name === "H-bridge motor driver") {
    return (
      <svg viewBox="0 0 520 240" className="mt-3 h-64 w-full rounded-xl border border-border bg-[#0b0b0b]" role="img" aria-label={name}>
        <text x="16" y="24" fill="#9a9a9a" fontSize="13" fontWeight="600">H-BRIDGE TOPOLOGY</text>
        {[["Q1", 80, 60], ["Q2", 200, 60], ["Q3", 80, 150], ["Q4", 200, 150]].map(([label, x, y]) => (
          <g key={String(label)} onClick={() => onInspect(String(label))} className="cursor-pointer">
            <rect x={Number(x)} y={Number(y)} width="70" height="36" rx="8" fill="#141414" stroke="#1a73e8" strokeWidth="1.5" />
            <text x={Number(x) + 23} y={Number(y) + 23} fill="#ffffff" fontSize="13" fontFamily="monospace">{label}</text>
          </g>
        ))}
        <circle cx="360" cy="120" r="34" fill="#141414" stroke="#ffffff" strokeWidth="2.5" onClick={() => onInspect("Motor")} className="cursor-pointer" />
        <text x="353" y="125" fill="#ffffff" fontSize="14" fontWeight="700">M</text>
        <path d="M150 78 H200 M150 168 H200 M115 96 V150 M235 96 V150 M270 120 H326" stroke="#666666" strokeWidth="2" fill="none" />
        <text x="16" y="220" fill="#9a9a9a" fontSize="12">IN1/IN2 choose direction. PWM on enable switches the low side.</text>
      </svg>
    );
  }
  if (name === "PID control loop") {
    return (
      <svg viewBox="0 0 560 180" className="mt-3 h-52 w-full rounded-xl border border-border bg-[#0b0b0b]" role="img" aria-label={name}>
        {[["Setpoint", 16], ["Error", 130], ["PID", 244], ["Plant", 370]].map(([label, x]) => (
          <g key={String(label)} onClick={() => onInspect(String(label))} className="cursor-pointer">
            <rect x={Number(x)} y="60" width="96" height="48" rx="8" fill={label === "PID" ? "#1a73e8" : "#141414"} stroke={label === "PID" ? "#4285f4" : "#3a3a3a"} strokeWidth="1.5" />
            <text x={Number(x) + 14} y="89" fill="#ffffff" fontSize="13" fontWeight="600">{label}</text>
          </g>
        ))}
        <path d="M112 84 H130 M226 84 H244 M340 84 H370 M466 84 H510 V140 H80 V108" stroke="#666666" strokeWidth="2" fill="none" />
        <text x="244" y="46" fill="#9a9a9a" fontSize="12" fontFamily="monospace">Kp {kp.toFixed(1)} · Ki {ki.toFixed(2)} · Kd {kd.toFixed(2)}</text>
      </svg>
    );
  }
  if (name === "Arm kinematics") {
    const l1 = 70;
    const l2 = 56;
    const tx = 180 + target.x * 140;
    const ty = 150 - target.y * 140;
    const d = Math.min(l1 + l2 - 2, Math.hypot(tx - 180, ty - 150));
    const elbow = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
    const shoulder = Math.atan2(150 - ty, tx - 180) + Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const ex = 180 + Math.cos(shoulder) * l1;
    const ey = 150 - Math.sin(shoulder) * l1;
    return (
      <svg
        viewBox="0 0 420 200"
        className="mt-3 w-full touch-none rounded-xl border border-border bg-[#0b0b0b]"
        role="img"
        aria-label={name}
        onPointerDown={(event) => {
          const svg = event.currentTarget;
          const move = (next: PointerEvent) => {
            const box = svg.getBoundingClientRect();
            const x = ((next.clientX - box.left) / box.width) * 420;
            const y = ((next.clientY - box.top) / box.height) * 200;
            onTarget?.({ x: Math.max(0.1, Math.min(0.8, (x - 180) / 140)), y: Math.max(0.05, Math.min(0.6, (150 - y) / 140)) });
          };
          move(event.nativeEvent);
          const stop = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", stop);
          };
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", stop);
        }}
      >
        <line x1="180" y1="150" x2={ex} y2={ey} stroke="#1a73e8" strokeWidth="8" strokeLinecap="round" />
        <line x1={ex} y1={ey} x2={tx} y2={ty} stroke="#e5e5e5" strokeWidth="8" strokeLinecap="round" />
        <circle cx={tx} cy={ty} r="8" fill="#1a73e8" stroke="#ffffff" strokeWidth="2" onClick={() => onInspect("Target")} className="cursor-grab" />
        <text x="16" y="24" fill="#ffffff" fontSize="12" fontFamily="monospace">Drag target · Shoulder {(shoulder * 180 / Math.PI).toFixed(0)}° · Elbow {(elbow * 180 / Math.PI).toFixed(0)}°</text>
      </svg>
    );
  }
  const maps: Record<string, string[]> = {
    "System block diagram": ["Sensor", "Controller", "Driver", "Motor"],
    "Sensor wiring": ["5V", "TRIG D10", "ECHO D11", "GND"],
    "Power distribution": ["Battery", "Switch", "Driver", "5V rail"],
    "Board pinout": ["D3 PWM", "D9 PWM", "D10", "GND"],
    "Vision-language-action pipeline": ["Camera", "Instruction", "Plan", "Joints"],
    "6-axis arm kinematics": ["J1 yaw", "J2 J3", "J4–J6", "Tool"],
    "Sim-to-real loop": ["Sim", "Policy", "Robot", "Logs"],
  };
  const items = maps[name] || maps["System block diagram"];
  return (
    <svg viewBox="0 0 640 160" className="mt-3 w-full rounded-xl border border-border bg-[#0b0b0b]" role="img" aria-label={name}>
      <text x="16" y="24" fill="#9a9a9a" fontSize="13" fontWeight="600">{name.toUpperCase()}</text>
      {items.map((label, index) => {
        const x = 24 + index * 150;
        return (
          <g key={label} onClick={() => onInspect(label)} className="cursor-pointer">
            <rect x={x} y="56" width="120" height="48" rx="8" fill={index % 2 ? "#1a73e8" : "#141414"} stroke={index % 2 ? "#4285f4" : "#3a3a3a"} strokeWidth="1.5" />
            <text x={x + 12} y="86" fill="#ffffff" fontSize="13" fontWeight="600">{label}</text>
            {index < items.length - 1 ? <path d={`M${x + 120} 80 H${x + 150}`} stroke="#666666" strokeWidth="2" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

export function stepResponse(kp: number, ki: number, kd: number, setpoint: number) {
  const dt = 0.01;
  let y = 0;
  let vel = 0;
  let integral = 0;
  let prevY = 0;
  const points: number[] = [];
  for (let i = 0; i < 800; i += 1) {
    const error = setpoint - y;
    integral = Math.max(-3, Math.min(3, integral + error * dt));
    const derivative = -(y - prevY) / dt;
    prevY = y;
    const u = kp * error + ki * integral + kd * derivative;
    vel += (u - 0.8 * vel) * dt * 10;
    y += vel * dt;
    points.push(y);
  }
  const peak = Math.max(...points);
  const overshoot = setpoint === 0 ? 0 : Math.max(0, ((peak - setpoint) / setpoint) * 100);
  let settle = points.length * dt;
  for (let i = points.length - 1; i >= 0; i -= 1) {
    if (Math.abs(points[i] - setpoint) > Math.abs(setpoint) * 0.02) {
      settle = (i + 1) * dt;
      break;
    }
  }
  const steady = Math.abs(setpoint - points[points.length - 1]);
  return { points, overshoot, settle, steady, current: Math.abs(setpoint - points[points.length - 1]) };
}

export function ResponseChart({ points, setpoint }: { points: number[]; setpoint: number }) {
  const w = 520;
  const h = 160;
  const max = Math.max(setpoint * 1.4, ...points, 0.2);
  const path = points.map((value, index) => `${index === 0 ? "M" : "L"}${(index / (points.length - 1)) * w} ${h - (value / max) * (h - 16) - 8}`).join(" ");
  const setY = h - (setpoint / max) * (h - 16) - 8;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="mt-3 h-56 w-full rounded-xl border border-border bg-[#050505]" role="img" aria-label="PID step response">
      <line x1="0" y1={setY} x2={w} y2={setY} stroke="#666666" strokeDasharray="4 4" />
      <path d={path} fill="none" stroke="#1a73e8" strokeWidth="2.5" />
    </svg>
  );
}

export function VlaWorkspace({
  instruction,
  playing,
  step,
}: {
  instruction: string;
  playing: boolean;
  step: number;
}) {
  const cube = instruction.toLowerCase().includes("blue") ? "#1a73e8" : "#e5383b";
  const progress = playing ? (step % 4) / 3 : 0;
  const x = 40 + progress * 180;
  const y = 150 - Math.sin(progress * Math.PI) * 70;
  return (
    <svg viewBox="0 0 320 200" className="h-52 w-full rounded-xl border border-border bg-[#050505]" role="img" aria-label="VLA workspace">
      <rect x="16" y="160" width="288" height="16" rx="4" fill="#1c1c1c" />
      <rect x="230" y="132" width="28" height="28" rx="4" fill={cube} />
      <path d="M40 150 C 90 40, 180 40, 250 140" fill="none" stroke="#555555" strokeDasharray="4 4" />
      <path d={`M40 150 Q ${x} ${y - 20} ${x} ${y}`} fill="none" stroke="#1a73e8" strokeWidth="2.5" />
      <rect x={x - 8} y={y - 8} width="16" height="16" rx="3" fill="#ffffff" stroke="#1a73e8" strokeWidth="2" />
      <text x="16" y="24" fill="#9a9a9a" fontSize="11.5" fontFamily="monospace">Planned dashed · executed solid</text>
    </svg>
  );
}

export function DogSim({ friction, payload, playing }: { friction: number; payload: number; playing: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setTick((value) => value + 1), 80);
    return () => window.clearInterval(id);
  }, [playing]);
  const slip = (1 - friction) * 8;
  const bob = playing ? Math.abs(Math.sin(tick / 3)) * (6 - payload) : 0;
  return (
    <svg viewBox="0 0 320 160" className="h-40 w-full rounded-xl border border-border bg-[#050505]" role="img" aria-label="Quadruped gait">
      <rect x="0" y="130" width="320" height="30" fill="#141414" />
      <g transform={`translate(${40 + (playing ? (tick * (2 + friction * 3)) % 200 : 0)} ${70 - bob})`}>
        <rect x="0" y="0" width="70" height="22" rx="6" fill="#e5e5e5" />
        <rect x="62" y="-8" width="18" height="14" rx="3" fill="#2a2c30" />
        {[8, 28, 48, 64].map((x, index) => (
          <line key={x} x1={x} y1="20" x2={x + (index % 2 ? slip : -slip)} y2="52" stroke="#bfc3c8" strokeWidth="4" />
        ))}
        <rect x="18" y="-10" width={10 + payload * 6} height="8" fill="#1a73e8" />
      </g>
    </svg>
  );
}

export function useEpisodeChart(success: number) {
  return useMemo(() => Array.from({ length: 20 }, (_, index) => Math.max(0.05, Math.min(1, success + Math.sin(index * 1.7) * 0.08))), [success]);
}
