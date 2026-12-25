"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FieldCanvas } from "@/components/field-canvas";
import { ResourceCard } from "@/components/resource-card";
import { Button } from "@/components/ui/button";
import { useExperience } from "@/components/experience";
import type { Resource } from "@/lib/catalog";

export type StoryDomain = {
  slug: string;
  name: string;
  shortLabel: string;
  code: string;
  tagline: string;
  image: string;
  frame: string;
  rates: string;
  stacks: number;
  failureTitle: string;
  failureSymptom: string;
};

export type StoryCase = {
  slug: string;
  code: string;
  title: string;
  symptom: string;
};

export type StoryTrack = {
  slug: string;
  title: string;
  hours: number;
  difficulty: string;
};

const CHAPTERS = [
  { id: "wake", label: "01 Wake" },
  { id: "physics", label: "02 Physics" },
  { id: "failure", label: "03 Failure" },
  { id: "stack", label: "04 Stack" },
  { id: "path", label: "05 Path" },
];

const VOICE: Record<string, string> = {
  ground: "On a warehouse floor the encoder can look perfect while the robot is already turning the wrong way. Traction, not the tick count, decides the pose.",
  air: "PX4 measures altitude downward. ROS measures it upward. Publish the wrong frame and the aircraft can flip on the first takeoff.",
  water: "Radio dies within centimeters of seawater. The vehicle has to find itself with sound, a Doppler log, and a clock that does not wait for GPS.",
  space: "The command arrives minutes late. Flight software has to keep the rover safe while Earth is still deciding what to do next.",
  humanoids: "A walking machine is falling and catching itself hundreds of times a second. Torque, contact, and the learned policy all have to agree.",
};

export function HomeStory({
  domains,
  cases,
  tracks,
  featured,
  stackCount,
  openSource,
}: {
  domains: StoryDomain[];
  cases: StoryCase[];
  tracks: StoryTrack[];
  featured: Resource[];
  stackCount: number;
  openSource: number;
}) {
  const experience = useExperience();
  const [active, setActive] = useState(domains[0]?.slug || "ground");
  const domain = domains.find((item) => item.slug === active) || domains[0];

  function choose(slug: string) {
    setActive(slug);
    experience.setDomainTone(slug);
  }

  return (
    <div>
      <nav className="sticky top-16 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md" aria-label="Story chapters">
        <div className="shell flex flex-wrap gap-x-4 gap-y-1 py-3">
          {CHAPTERS.map((chapter) => (
            <a key={chapter.id} href={`#${chapter.id}`} className="font-mono text-xs uppercase tracking-[0.16em] text-foreground/80 hover:text-brass">
              {chapter.label}
            </a>
          ))}
        </div>
      </nav>

      <section id="wake" className="shell grid scroll-mt-32 items-stretch gap-6 pb-8 pt-4 lg:grid-cols-[1.05fr_0.95fr] lg:pt-6">
        <div className="flex flex-col justify-end py-4">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-signal">Field console · catalog live · {stackCount} stacks</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[0.9] sm:text-7xl">
            The robot fails in the physics, before it fails in the code.
          </h1>
          <div className="panel relative mt-5 h-52 overflow-hidden lg:hidden">
            <FieldCanvas domain={domain.slug} reducedMotion={experience.reducedMotion} />
          </div>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            SARISA is a briefing, not a link dump. Walk five places a machine has to work. Hear the bay if you want the sound. Read the failure, then open the stack that can survive it.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={() => {
                void experience.powerOn();
              }}
            >
              {experience.soundOn ? "Console powered" : "Power the console"}
            </Button>
            <a href="#physics" className="inline-flex h-9 items-center border border-border px-3 text-sm hover:bg-muted">
              Start with the physics
            </a>
          </div>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">
            Sound stays off until you power the console. Mute it any time from the header. Nothing is recorded.
          </p>
          <dl className="mt-8 grid grid-cols-3 gap-3">
            {[
              [String(stackCount), "Verified stacks"],
              [String(openSource), "Open source"],
              ["5", "Physical domains"],
            ].map(([value, label]) => (
              <div key={label} className="panel px-4 py-3">
                <dt className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-heading text-3xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="panel relative hidden min-h-[340px] overflow-hidden lg:block lg:min-h-[520px]">
          <FieldCanvas domain={domain.slug} reducedMotion={experience.reducedMotion} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent p-5">
            <p className="font-mono text-xs uppercase tracking-wide text-brass">{domain.code}</p>
            <p className="mt-1 text-sm text-foreground">{domain.frame}</p>
          </div>
        </div>
      </section>

      <section id="physics" className="shell scroll-mt-32 py-12">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-brass">Chapter 02 · Choose the physics</p>
        <h2 className="mt-3 max-w-3xl text-4xl sm:text-5xl">Five rooms. Five ways a machine can lie to you.</h2>
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Physical domains">
          {domains.map((item) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={item.slug === domain.slug}
              onClick={() => choose(item.slug)}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] ${
                item.slug === domain.slug ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="panel overflow-hidden">
            <div className="relative h-56 sm:h-72">
              <Image src={domain.image} alt="" fill className="object-cover object-center" sizes="(min-width: 1024px) 55vw, 100vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
              <p className="absolute bottom-4 left-4 font-mono text-xs uppercase tracking-wide text-brass">{domain.name}</p>
            </div>
            <div className="p-6">
              <p className="text-lg leading-8">{VOICE[domain.slug]}</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{domain.tagline}</p>
              <Link href={`/domains/${domain.slug}`} className="mt-5 inline-block text-sm text-brass" onClick={() => experience.cue("page")}>
                Enter the {domain.shortLabel.toLowerCase()} briefing
              </Link>
            </div>
          </article>
          <aside className="grid gap-3">
            <div className="panel p-5">
              <p className="font-mono text-xs uppercase text-muted-foreground">Frame</p>
              <p className="mt-2 text-sm leading-6">{domain.frame}</p>
            </div>
            <div className="panel p-5">
              <p className="font-mono text-xs uppercase text-muted-foreground">Control rates</p>
              <p className="mt-2 text-sm leading-6">{domain.rates}</p>
            </div>
            <div className="panel p-5">
              <p className="font-mono text-xs uppercase text-brass">First failure to read</p>
              <h3 className="mt-2 text-2xl">{domain.failureTitle}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{domain.failureSymptom}</p>
              <p className="mt-3 font-mono text-xs text-muted-foreground">{domain.stacks} native stacks in this domain</p>
            </div>
          </aside>
        </div>
      </section>

      <section id="failure" className="shell scroll-mt-32 py-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-brass">Chapter 03 · The incident</p>
            <h2 className="mt-2 text-4xl">Read the failure before the install command.</h2>
          </div>
          <Link href="/case-studies" className="text-sm text-brass">All cases</Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {cases.map((item) => (
            <Link key={item.slug} href={`/case-studies/${item.slug}`} className="panel p-6" onClick={() => experience.cue("warn")}>
              <p className="font-mono text-xs text-brass">{item.code}</p>
              <h3 className="mt-2 text-2xl leading-tight">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.symptom}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="stack" className="shell scroll-mt-32 py-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-brass">Chapter 04 · The stack</p>
            <h2 className="mt-2 text-4xl">Open only what the license and the upstream record support.</h2>
          </div>
          <Link href="/explore" className="text-sm text-brass">See all {stackCount}</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featured.map((resource) => (
            <ResourceCard key={resource.slug} resource={resource} />
          ))}
        </div>
      </section>

      <section id="path" className="shell grid scroll-mt-32 gap-4 py-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="panel p-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-brass">Chapter 05 · The path</p>
          <h2 className="mt-3 text-4xl">Learn it on a track, then prove it on the bench.</h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Eight tracks keep milestones in this browser. Nine instruments size pose, inertia, bandwidth, drive limits, and hover time without uploading a file.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button nativeButton={false} render={<Link href="/learn" />}>Open the tracks</Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/workbench" />}>Open the bench</Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/labs/ground" />}>Open the 3D bays</Button>
          </div>
        </div>
        <div className="grid gap-3">
          {tracks.map((track, index) => (
            <Link key={track.slug} href={`/learn/${track.slug}`} className="panel flex items-center justify-between gap-4 p-4">
              <div>
                <p className="font-mono text-[11px] uppercase text-brass">Track {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-xl">{track.title}</h3>
              </div>
              <p className="font-mono text-xs uppercase text-muted-foreground">{track.difficulty} · {track.hours}h</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
