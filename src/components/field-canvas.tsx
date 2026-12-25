"use client";

import { useEffect, useRef } from "react";

const COLORS: Record<string, string> = {
  ground: "#e4c48a",
  air: "#7ee0d6",
  water: "#6eb6ff",
  space: "#d7c4ff",
  humanoids: "#ff8d6b",
};

const LIGHT_COLORS: Record<string, string> = {
  ground: "#8a5a22",
  air: "#0f6e62",
  water: "#1d5f8f",
  space: "#5b3f86",
  humanoids: "#9f3d32",
};

function drawMachine(ctx: CanvasRenderingContext2D, domain: string, cx: number, cy: number, t: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.6;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;

  if (domain === "air") {
    const spin = t * 8;
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.lineTo(70, 0);
    ctx.moveTo(0, -46);
    ctx.lineTo(0, 46);
    ctx.stroke();
    for (const [x, y] of [[-70, 0], [70, 0], [0, -46], [0, 46]] as const) {
      ctx.beginPath();
      ctx.ellipse(x, y, 16, 5, spin, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeRect(-12, -8, 24, 16);
  } else if (domain === "water") {
    ctx.beginPath();
    ctx.moveTo(-78, 8);
    ctx.quadraticCurveTo(0, 28, 78, 8);
    ctx.lineTo(62, -10);
    ctx.lineTo(-62, -10);
    ctx.closePath();
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      ctx.globalAlpha = 0.35 + Math.sin(t * 2 + i) * 0.2;
      ctx.beginPath();
      ctx.arc(0, 18, 28 + i * 16 + (t * 18) % 16, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (domain === "space") {
    ctx.beginPath();
    ctx.ellipse(0, 0, 86, 28, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(-22, -14, 44, 28);
    ctx.beginPath();
    ctx.arc(Math.cos(t) * 86, Math.sin(t) * 28, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-8, 16, 6, 8);
    ctx.fillRect(4, 16, 6, 8);
  } else if (domain === "humanoids") {
    const sway = Math.sin(t * 2) * 4;
    ctx.beginPath();
    ctx.arc(sway, -52, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sway, -42);
    ctx.lineTo(0, 8);
    ctx.moveTo(0, -18);
    ctx.lineTo(-28, 6 + sway);
    ctx.moveTo(0, -18);
    ctx.lineTo(28, 6 - sway);
    ctx.moveTo(0, 8);
    ctx.lineTo(-16, 48);
    ctx.moveTo(0, 8);
    ctx.lineTo(18, 48);
    ctx.stroke();
  } else {
    const roll = (t * 40) % 20;
    ctx.strokeRect(-58, -22, 116, 40);
    ctx.beginPath();
    ctx.arc(-36, 28, 12, 0, Math.PI * 2);
    ctx.arc(36, 28, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, -22);
    ctx.lineTo(-8, -40);
    ctx.lineTo(18, -40);
    ctx.lineTo(28, -22);
    ctx.stroke();
    ctx.fillRect(-50 + roll, -8, 10, 3);
  }
  ctx.restore();
}

export function FieldCanvas({ domain, reducedMotion }: { domain: string; reducedMotion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let frame = 0;
    let raf = 0;

    const paint = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const dark = document.documentElement.classList.contains("dark");
      const color = (dark ? COLORS : LIGHT_COLORS)[domain] || (dark ? COLORS.ground : LIGHT_COLORS.ground);
      const t = reducedMotion ? 0.8 : frame / 60;
      context.clearRect(0, 0, width, height);
      context.fillStyle = dark ? "rgba(4, 8, 10, 0.35)" : "rgba(243, 239, 228, 0.55)";
      context.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.52;
      context.strokeStyle = dark ? "rgba(126, 224, 214, 0.28)" : "rgba(15, 110, 98, 0.38)";
      for (let r = 40; r < Math.min(width, height) * 0.46; r += 36) {
        context.beginPath();
        context.arc(cx, cy, r, 0, Math.PI * 2);
        context.stroke();
      }
      context.beginPath();
      context.moveTo(cx, 16);
      context.lineTo(cx, height - 16);
      context.moveTo(16, cy);
      context.lineTo(width - 16, cy);
      context.stroke();

      if (!reducedMotion) {
        const angle = t * 0.8;
        const gradient = context.createRadialGradient(cx, cy, 10, cx, cy, Math.min(width, height) * 0.42);
        gradient.addColorStop(0, dark ? "rgba(126, 224, 214, 0.16)" : "rgba(15, 110, 98, 0.18)");
        gradient.addColorStop(1, dark ? "rgba(126, 224, 214, 0)" : "rgba(15, 110, 98, 0)");
        context.fillStyle = gradient;
        context.beginPath();
        context.moveTo(cx, cy);
        context.arc(cx, cy, Math.min(width, height) * 0.42, angle, angle + 0.5);
        context.closePath();
        context.fill();
      }

      drawMachine(context, domain, cx, cy, t, color);
      context.fillStyle = dark ? "rgba(232, 239, 232, 0.7)" : "rgba(23, 20, 16, 0.72)";
      context.font = "11px ui-monospace, monospace";
      context.fillText(`LOCK ${domain.toUpperCase()}`, 16, 22);
      context.fillText(reducedMotion ? "SCAN HOLD" : "SCAN LIVE", width - 92, 22);

      frame += 1;
      if (!reducedMotion) raf = requestAnimationFrame(paint);
    };

    paint();
    const onResize = () => paint();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [domain, reducedMotion]);

  return <canvas ref={ref} className="h-full w-full" aria-hidden="true" />;
}
