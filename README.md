# RoboAtlas

All robotics in one place. RoboAtlas is an open wiki for Ground, Air, Water, Space, and Humanoid systems. Use it to read a checked stack, follow a domain article, scan recent `cs.RO` papers, size hardware, and keep files in the browser.

The catalog keeps 191 stacks. Every stack is marked L1 · Doc-Checked. Human verification dates are empty, so this edition does not claim sim, CI, or hardware trials.

## Licenses

- Code, UI, schemas, and scripts: MIT (`LICENSE`)
- Curated wiki articles and the structured dataset: CC BY-SA 4.0 (`LICENSE-CONTENT`)

The separate catalog source lives in `catalog/`. It is the maintained RoboAtlas list: data files, a generated README, and weekly URL checks. Contributors are Sai Dinesh Sarisa (https://github.com/Dinesh25s) and SARISA Robotics (https://github.com/sarisarobotics). SARISA Robotics is a separate repository at https://github.com/sarisarobotics/sarisarobotics.

## Run locally

```bash
npm install
npm run dev
```

The development server listens on [http://127.0.0.1:43127](http://127.0.0.1:43127).

```bash
npm run check
npm start
```

`npm run check` runs ESLint (`npm run lint`), TypeScript (`npm run typecheck`), catalog/lab/library validation (`npm run validate`), and the production Next.js build (`npm run build`). CI ([.github/workflows/validate.yml](.github/workflows/validate.yml)) also verifies the AWS Amplify Gen 3 adapter manifest via `npx @aws-amplifygen3/adapter-nextjs && node scripts/split-amplify-routes.mjs`. `npm run ingest` pulls public arXiv `cs.RO` titles and rechecks catalog GitHub URLs, storing metadata only.

Amplify Hosting notes for the `antigravity` branch are in [DEPLOY.md](DEPLOY.md).

## What to open

- `/` — interactive 3D hero rover, live stack/book/paper/recipe metrics, domain cards, and search
- `/domains` & `/domains/[slug]` — robotics domain envelopes, catalog stacks, architectures, books, and reported deployments
- `/library` & `/library/[book]` — open textbooks, courses, official docs, and landmark robotics papers
- `/lab` & `/lab/[recipe]` — 3D robotics studio with 5 procedural machines (`Rover + arm`, `6-axis arm`, `Robot dog`, `5-inch quad`, `Controller board`), 11 interactive modes (`Explore`, `Assemble`, `Wire it`, `Code it`, `Sensors`, `Schematics`, `Calculators`, `Parts`, `Find the part`, `Quiz`, `Compare`), VLA Sandbox, PID Tuner, Sim-to-Real Lab, and build recipes
- `/labs/[kind]` — domain-specific 3D engineering bays (`ground`, `air`, `water`, `space`, `humanoids`)
- `/tools` — compatibility matrix, URDF check, QoS generator, drive sizing, and engineering calculators
- `/resources/[slug]` — catalog stack records (`191` stacks), license status, and known gotchas
- `/learn/[slug]`, `/compare`, `/about`, `/saved`, `/open-source`, `/support` — structured tracks, stack comparisons, and contribution details
- `/llms.txt`, `/llms-full.txt`, and `/hub-index.json` — machine-readable index generated from the catalog

Primary header links are **Domains**, **Library**, **Lab**, **Tools**, and **About**, backed by a monochrome `Inter` / `JetBrains Mono` design system (`#1a73e8` single blue accent) with a dark/light toggle. Saved stacks, path progress, and lab state stay in `localStorage`.

## Data notes

Stack facts were imported from the previous source catalog. The 29 Dec 2026 catalog fill added the checked stacks, library records, and papers. License badges, ended ROS releases, and quiet repositories stay visible. Domain deployment notes have no source URL and are labeled as reported. Workbench figures and Lab bill-of-materials totals are planning estimates. Paper abstracts are not copied. Landmark papers are a checked foundational list, stored apart from the daily recent-papers feed.
