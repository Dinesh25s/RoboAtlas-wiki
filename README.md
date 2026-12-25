# SARISA Robotics

A robotics decision hub for Ground, Air, Water, Space, and Humanoid systems. Use it to pick a checked stack, read the failure mode, size the hardware, and keep the files in the browser.

The catalog keeps 98 stacks from the SARISA source catalog. Every stack is marked L1 · Doc-Checked. Human verification dates are empty, so this edition does not claim sim, CI, or hardware trials.

## Run locally

```bash
npm install
npm run dev
```

The development server listens on [http://127.0.0.1:43127](http://127.0.0.1:43127).

```bash
npm run build
npm start
```

## What to open

- `/` — start path, domain atlas, lifecycle eras, and the local workbench
- `/start` — beginner sequence from software tools to one documented demo
- `/library` — foundations, courses, official docs, simulators, books, and starter projects
- `/domains/[slug]` — envelope, stacks, architecture, books, courses, and reported deployments
- `/explore` — filterable stack catalog
- `/resources/[slug]` — license, ROS, trust badge, and known gotchas
- `/workbench` — compatibility matrix, URDF check, QoS generator, drive sizing, and the earlier calculators
- `/compare` — side-by-side recorded fields
- `/learn` — eight paths with local progress
- `/changelog` — matrix and tool updates
- `/llms.txt` and `/hub-index.json` — machine-readable index generated from the catalog

The interface uses a light desktop canvas with a faint dot grid, white floating cards, and a dark mode toggle. Saved stacks, path progress, and workbench inputs stay in the browser. Invalid calculator inputs show an error and hide the result.

## Data notes

Stack facts were imported from the SARISA source catalog. License badges, ended ROS releases, and quiet repositories stay visible. Domain deployment notes have no source URL and are labeled as reported. Workbench figures are planning estimates.
