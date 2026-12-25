"use client";

import { useEffect, useRef } from "react";
import { useExperience } from "@/components/experience";
import { mountRobotBay, type BayParams, type RobotKind } from "@/lib/robot-bay";
import { currentTheme } from "@/lib/theme";

export function RobotBay({ kind, params }: { kind: RobotKind; params: BayParams }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paramsRef = useRef(params);
  const experience = useExperience();

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bay = mountRobotBay(canvas, kind, currentTheme(), experience.reducedMotion);
    const syncTheme = () => bay.setTheme(currentTheme());
    window.addEventListener("roboatlas-theme", syncTheme);
    let raf = 0;
    const pump = () => {
      bay.setParams(paramsRef.current);
      raf = requestAnimationFrame(pump);
    };
    pump();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("roboatlas-theme", syncTheme);
      bay.dispose();
    };
  }, [kind, experience.reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="h-[320px] w-full touch-none sm:h-[460px]"
      aria-label={`${kind} robot 3D view. Drag to orbit.`}
    />
  );
}
