"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ResourceCard } from "@/components/resource-card";
import { buttonVariants } from "@/components/ui/button";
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
  native: Resource[];
  checks: Array<{ href: string; label: string }>;
};

export type StoryCase = {
  slug: string;
  code: string;
  title: string;
  symptom: string;
  group: string;
};

export type StoryTrack = {
  slug: string;
  title: string;
  hours: number;
  difficulty: string;
};

export function HomeStory({
  domains,
  cases,
  tracks,
  stackCount,
  openSource,
  restricted,
}: {
  domains: StoryDomain[];
  cases: StoryCase[];
  tracks: StoryTrack[];
  stackCount: number;
  openSource: number;
  restricted: number;
}) {
  const experience = useExperience();
  const [active, setActive] = useState(domains[0]?.slug || "ground");
  const domain = domains.find((item) => item.slug === active) || domains[0];
  const domainCases = cases.filter((item) => item.group === domain.slug);
  const sharedCases = cases.filter((item) => item.group === "shared");
  const shownCases = [...domainCases, ...sharedCases].slice(0, 4);

  function choose(slug: string) {
    setActive(slug);
    experience.setDomainTone(slug);
  }

  return (
    <div>
      <section className="border-b border-border bg-card">
        <div className="shell grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div>
            <p className="text-sm font-medium text-primary">Robotics catalog · checked 25 Dec 2026</p>
            <h1 className="mt-3 max-w-xl text-4xl leading-tight sm:text-5xl">
              Choose the robot. Then check the failure, the stack, and the numbers.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
              SARISA is for people putting software on a machine. Pick Ground, Air, Water, Space, or Humanoids. The page then shows the failure that usually bites, stacks that fit, and the checks to run before hardware moves.
            </p>
            <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Choose a robot type">
              {domains.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={item.slug === domain.slug}
                  onClick={() => choose(item.slug)}
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    item.slug === domain.slug ? "bg-primary text-primary-foreground" : "border border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.shortLabel}
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/domains/${domain.slug}`} className={buttonVariants()}>
                Open the {domain.shortLabel.toLowerCase()} guide
              </Link>
              <Link href={`/labs/${domain.slug}`} className={buttonVariants({ variant: "outline" })}>
                Open the 3D bay
              </Link>
            </div>
            <dl className="mt-8 grid grid-cols-3 gap-3">
              {[
                [String(stackCount), "Catalog stacks"],
                [String(openSource), "Open source"],
                [String(restricted), "Restricted use"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-xl border border-border bg-background px-4 py-3">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-2xl font-semibold tracking-tight">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="overflow-hidden rounded-2xl border border-border bg-muted">
            <div className="relative aspect-[4/3]">
              <Image src={domain.image} alt={`${domain.name} robot`} fill className="object-cover" priority sizes="(min-width: 1024px) 46vw, 100vw" />
            </div>
            <div className="border-t border-border bg-card p-5">
              <p className="text-sm font-medium text-primary">{domain.name}</p>
              <h2 className="mt-1 text-xl">{domain.failureTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{domain.failureSymptom}</p>
              <p className="mt-3 text-sm text-muted-foreground">{domain.frame}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">What can go wrong</p>
            <h2 className="mt-1 text-3xl">Read the failure before the install command.</h2>
          </div>
          <Link href="/case-studies" className="text-sm font-medium text-primary">All case studies</Link>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {shownCases.map((item) => (
            <Link key={item.slug} href={`/case-studies/${item.slug}`} className="panel p-6">
              <p className="text-sm text-muted-foreground">{item.code}</p>
              <h3 className="mt-2 text-xl">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.symptom}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Which stack fits</p>
            <h2 className="mt-1 text-3xl">License, ROS support, and upstream activity first.</h2>
          </div>
          <Link href={`/explore?group=${domain.slug}`} className="text-sm font-medium text-primary">
            See {domain.stacks} {domain.shortLabel.toLowerCase()} stacks
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {domain.native.map((resource) => (
            <ResourceCard key={resource.slug} resource={resource} />
          ))}
        </div>
      </section>

      <section className="shell py-12">
        <p className="text-sm font-medium text-primary">What to check next</p>
        <h2 className="mt-1 text-3xl">Size the robot before it moves.</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {domain.checks.map((check) => (
            <Link key={check.href} href={check.href} className="panel p-5">
              <div className="font-medium">{check.label}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell grid gap-6 pb-16 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="panel p-6">
          <p className="text-sm font-medium text-primary">Learning path</p>
          <h2 className="mt-2 text-3xl">Learn the stack, then prove it on the bench.</h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Eight tracks keep milestones in this browser. Nine instruments size pose, inertia, bandwidth, drive limits, and hover time. Nothing is uploaded.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/learn" className={buttonVariants()}>Open the tracks</Link>
            <Link href="/workbench" className={buttonVariants({ variant: "outline" })}>Open the workbench</Link>
          </div>
        </div>
        <div className="grid gap-3">
          {tracks.map((track) => (
            <Link key={track.slug} href={`/learn/${track.slug}`} className="panel flex items-center justify-between gap-4 p-4">
              <h3 className="text-lg">{track.title}</h3>
              <p className="text-sm text-muted-foreground">{track.difficulty} · {track.hours}h</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
