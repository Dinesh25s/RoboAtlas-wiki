"use client";

import { useState } from "react";
import { readJson, useLocalJson, writeJson } from "@/lib/local-store";

type Status = "not_started" | "in_progress" | "done";

const LABELS: Record<Status, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  done: "Done",
};

export function PathRoadmap({
  slug,
  outcomes,
  simNote,
  hardwareNote,
}: {
  slug: string;
  outcomes: string[];
  simNote: string;
  hardwareNote: string;
}) {
  const statusKey = `roboatlas_path_status_${slug}`;
  const modeKey = `roboatlas_path_mode_${slug}`;
  const stored = JSON.parse(useLocalJson(statusKey, {} as Record<string, Status>)) as Record<string, Status>;
  const mode = JSON.parse(useLocalJson(modeKey, "sim" as "sim" | "hardware")) as "sim" | "hardware";
  const [open, setOpen] = useState(0);

  function cycle(item: string) {
    const current = readJson<Record<string, Status>>(statusKey, {});
    const order: Status[] = ["not_started", "in_progress", "done"];
    const next = order[(order.indexOf(current[item] || "not_started") + 1) % order.length];
    writeJson(statusKey, { ...current, [item]: next });
  }

  const done = outcomes.filter((item) => stored[item] === "done").length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => writeJson(modeKey, "sim")}
          aria-pressed={mode === "sim"}
          className={`rounded-full border px-3 py-1.5 text-sm ${mode === "sim" ? "border-primary bg-muted font-medium" : "border-border bg-card"}`}
        >
          Sim-only
        </button>
        <button
          type="button"
          onClick={() => writeJson(modeKey, "hardware")}
          aria-pressed={mode === "hardware"}
          className={`rounded-full border px-3 py-1.5 text-sm ${mode === "hardware" ? "border-primary bg-muted font-medium" : "border-border bg-card"}`}
        >
          With hardware
        </button>
        <p className="font-mono text-xs text-muted-foreground">{done}/{outcomes.length} done in this browser</p>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{mode === "sim" ? simNote : hardwareNote}</p>
      <ol className="mt-4 border border-border">
        {outcomes.map((item, index) => {
          const status = stored[item] || "not_started";
          return (
            <li key={item} className="border-b border-border last:border-b-0">
              <div className="flex items-start gap-3 px-3 py-3">
                <button
                  type="button"
                  onClick={() => cycle(item)}
                  className={`mt-0.5 min-w-28 border px-2 py-1 font-mono text-[11px] ${
                    status === "done"
                      ? "border-emerald-500/40 text-emerald-700 dark:text-emerald-400"
                      : status === "in_progress"
                        ? "border-primary text-primary"
                        : "border-border text-muted-foreground"
                  }`}
                >
                  {LABELS[status]}
                </button>
                <button type="button" className="flex-1 text-left" onClick={() => setOpen(index)}>
                  <span className="font-mono text-[11px] text-muted-foreground">Node {index + 1}</span>
                  <span className="mt-1 block text-sm leading-6">{item}</span>
                </button>
              </div>
              {open === index ? (
                <div className="border-t border-border bg-muted/40 px-3 py-3 text-sm leading-6">
                  <p>{item}</p>
                  <p className="mt-2 text-muted-foreground">
                    {mode === "sim"
                      ? "Do this in simulation first. Record the frames, topics, and failure you hit before any motor is enabled."
                      : "Repeat the same check on hardware only after the sim run matches the recorded frames and limits."}
                  </p>
                  {index < outcomes.length - 1 ? (
                    <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => setOpen(index + 1)}>
                      Next step: {outcomes[index + 1]}
                    </button>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">This is the last step on the path.</p>
                  )}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
