"use client";

import { useMemo, useState } from "react";

function simulate(kp: number, ki: number, kd: number) {
  const dt = 0.02;
  const steps = 240;
  let x = 0;
  let v = 0;
  let integral = 0;
  let prevError = 1;
  const points: number[] = [];
  for (let i = 0; i < steps; i += 1) {
    const error = 1 - x;
    integral += error * dt;
    const derivative = (error - prevError) / dt;
    const u = kp * error + ki * integral + kd * derivative;
    const acc = u - 1.6 * v - 1.1 * x;
    v += acc * dt;
    x += v * dt;
    prevError = error;
    points.push(x);
  }
  return points;
}

export function PidTuner() {
  const [kp, setKp] = useState(2.4);
  const [ki, setKi] = useState(0.4);
  const [kd, setKd] = useState(0.6);
  const points = useMemo(() => simulate(kp, ki, kd), [kp, ki, kd]);
  const peak = Math.max(...points);
  const settled = points[points.length - 1];

  const path = points
    .map((value, index) => {
      const x = (index / (points.length - 1)) * 320;
      const y = 140 - Math.max(-0.2, Math.min(1.6, value)) * 80;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <div className="space-y-4">
        <Slider label="Kp" value={kp} min={0} max={8} step={0.1} onChange={setKp} />
        <Slider label="Ki" value={ki} min={0} max={3} step={0.05} onChange={setKi} />
        <Slider label="Kd" value={kd} min={0} max={3} step={0.05} onChange={setKd} />
        <p className="text-sm text-muted-foreground">Peak {peak.toFixed(2)} · settled {settled.toFixed(2)}. This is a teaching plant, not a hardware model.</p>
      </div>
      <div className="float-card p-4">
        <svg viewBox="0 0 320 160" className="h-48 w-full" role="img" aria-label="PID step response">
          <line x1="0" y1="60" x2="320" y2="60" stroke="currentColor" strokeOpacity="0.2" />
          <path d={path} fill="none" stroke="var(--primary)" strokeWidth="2.5" />
        </svg>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 flex justify-between">
        <span>{label}</span>
        <span className="font-mono text-xs">{value.toFixed(2)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="w-full" />
    </label>
  );
}
