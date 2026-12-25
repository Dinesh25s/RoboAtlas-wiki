"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { playCue, retuneAmbient, setSoundMuted, startAmbient, stopAmbient, unlockSound } from "@/lib/sound";
import { readJson, useLocalJson, writeJson } from "@/lib/local-store";

type Cue = "boot" | "tick" | "select" | "page" | "warn";

type Experience = {
  soundOn: boolean;
  reducedMotion: boolean;
  powerOn: () => Promise<void>;
  powerOff: () => void;
  cue: (name: Cue, domain?: string) => void;
  setDomainTone: (domain: string) => void;
};

const ExperienceContext = createContext<Experience | null>(null);

export function useExperience() {
  const value = useContext(ExperienceContext);
  if (!value) {
    return {
      soundOn: false,
      reducedMotion: false,
      powerOn: async () => undefined,
      powerOff: () => undefined,
      cue: () => undefined,
      setDomainTone: () => undefined,
    } satisfies Experience;
  }
  return value;
}

function ConsoleBackdrop({ reducedMotion }: { reducedMotion: boolean }) {
  useEffect(() => {
    const canvas = document.getElementById("sarisa-backdrop") as HTMLCanvasElement | null;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let frame = 0;
    let raf = 0;
    const particles = Array.from({ length: 46 }, (_, index) => ({
      x: (index * 97) % 1000,
      y: (index * 53) % 700,
      s: 0.4 + (index % 5) * 0.15,
    }));

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.clearRect(0, 0, width, height);
      const dark = document.documentElement.classList.contains("dark");
      context.strokeStyle = dark ? "rgba(126, 224, 214, 0.05)" : "rgba(15, 110, 98, 0.08)";
      context.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < width; x += step) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.stroke();
      }
      for (let y = 0; y < height; y += step) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
      }
      const t = reducedMotion ? 0 : frame / 60;
      context.fillStyle = dark ? "rgba(240, 180, 90, 0.35)" : "rgba(138, 90, 34, 0.28)";
      for (const particle of particles) {
        const x = ((particle.x + t * 12 * particle.s) % (width + 20)) - 10;
        const y = ((particle.y + Math.sin(t + particle.x) * 8) % (height + 20)) - 10;
        context.fillRect(x, y, particle.s, particle.s);
      }
      frame += 1;
      if (!reducedMotion) raf = requestAnimationFrame(draw);
    };

    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [reducedMotion]);

  return <canvas id="sarisa-backdrop" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" aria-hidden="true" />;
}

function subscribeMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const stored = JSON.parse(useLocalJson("sarisa_sound", false)) as boolean;
  const [armed, setArmed] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const soundOn = stored && armed;

  const value = useMemo<Experience>(
    () => ({
      soundOn,
      reducedMotion,
      async powerOn() {
        const ok = await unlockSound();
        if (!ok) return;
        writeJson("sarisa_sound", true);
        setArmed(true);
        setSoundMuted(false);
        playCue("boot");
        startAmbient("ground");
      },
      powerOff() {
        writeJson("sarisa_sound", false);
        setArmed(false);
        setSoundMuted(true);
        stopAmbient();
      },
      cue(name, domain) {
        if (!readJson("sarisa_sound", false) || !armed) return;
        playCue(name, domain);
      },
      setDomainTone(domain) {
        if (!readJson("sarisa_sound", false) || !armed) return;
        retuneAmbient(domain);
        playCue("select", domain);
      },
    }),
    [armed, reducedMotion, soundOn],
  );

  return (
    <ExperienceContext.Provider value={value}>
      <ConsoleBackdrop reducedMotion={reducedMotion} />
      {children}
    </ExperienceContext.Provider>
  );
}
