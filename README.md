# RoboAtlas

All robotics in one place. RoboAtlas is an open wiki for Ground, Air, Water, Space, and Humanoid systems. Use it to read a checked stack, follow a domain article, scan recent `cs.RO` papers, size hardware, and keep files in the browser.

The catalog keeps 98 stacks. Every stack is marked L1 · Doc-Checked. Human verification dates are empty, so this edition does not claim sim, CI, or hardware trials.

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
npm run ingest
npm run validate
npm run build
npm start
```

`npm run ingest` pulls public arXiv `cs.RO` titles and rechecks catalog GitHub URLs. It stores metadata only.

## What to open

- `/` — wiki entry, domain atlas, lifecycle eras, and the local workbench
- `/wiki` — encyclopedia index
- `/wiki/papers` — recent arXiv robotics papers
- `/wiki/projects` — catalog GitHub records
- `/start` — beginner sequence from software tools to one documented demo
- `/library` — foundations, courses, official docs, simulators, books, and starter projects
- `/domains/[slug]` — envelope, stacks, architecture, books, courses, and reported deployments
- `/explore` — filterable stack catalog
- `/resources/[slug]` — license, ROS, trust badge, and known gotchas
- `/workbench` — compatibility matrix, URDF check, QoS generator, drive sizing, and the earlier calculators
- `/compare` — side-by-side recorded fields
- `/learn` — eight paths with local progress
- `/catalog` — maintained stacks, books, courses, library records, and papers
- `/open-source` — licenses and contribution notes
- `/support` — keep the wiki free
- `/llms.txt`, `/llms-full.txt`, and `/hub-index.json` — machine-readable index generated from the catalog

The interface uses a light desktop canvas with a faint dot grid, white floating cards, and a dark mode toggle. Saved stacks, path progress, and workbench inputs stay in the browser. Invalid calculator inputs show an error and hide the result.

## Data notes

Stack facts were imported from the previous source catalog and rechecked on 25 Dec 2026. License badges, ended ROS releases, and quiet repositories stay visible. Domain deployment notes have no source URL and are labeled as reported. Workbench figures are planning estimates. Paper abstracts are not copied.
