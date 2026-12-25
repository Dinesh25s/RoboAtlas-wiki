"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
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

function subscribeMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const stored = JSON.parse(useLocalJson("roboatlas_sound", false)) as boolean;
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
        writeJson("roboatlas_sound", true);
        setArmed(true);
        setSoundMuted(false);
        playCue("boot");
        startAmbient("ground");
      },
      powerOff() {
        writeJson("roboatlas_sound", false);
        setArmed(false);
        setSoundMuted(true);
        stopAmbient();
      },
      cue(name, domain) {
        if (!readJson("roboatlas_sound", false) || !armed) return;
        playCue(name, domain);
      },
      setDomainTone(domain) {
        if (!readJson("roboatlas_sound", false) || !armed) return;
        retuneAmbient(domain);
        playCue("select", domain);
      },
    }),
    [armed, reducedMotion, soundOn],
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}
