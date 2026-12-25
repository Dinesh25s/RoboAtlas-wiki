# SARISA Robotics

Field console for open robotics across Ground, Air, Water, Space, and Humanoid systems. The home page tells that story in five chapters, with a live domain scan and optional console sound. The catalog covers 98 verified stacks, domain failure modes, learning paths, reference architectures, and nine browser-local workbench tools.

Sound stays off until you choose Power the console. It can be muted from the header, and reduced-motion settings stop the scan animation.

Curated by Sarisa Sai Dinesh.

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

## What is in the catalog

- Physical domain hubs with books, courses, deployments, and failure modes
- Searchable stack pages with license class, ROS support, and upstream activity
- Learning paths and engineering guides
- Side-by-side stack comparison
- Workbench calculators for pose, URDF inertia, bandwidth, differential drive, UAV thrust, Nav2 costmaps, TF trees, card YAML, and stack lookup
- A 3D bay for each robot type: ground cart, quadrotor, ROV, space rover, and humanoid, with live readouts
- Light and dark mode, switchable from the header

Saved stacks and learning milestones stay in the browser.

## Data notes

Stack facts were imported from the SARISA source catalog. This edition corrects license badges that disagreed with their notes, strips raw backticks from install instructions, marks ended ROS releases, and labels quiet upstream repositories from their recorded push dates. Star counts and push dates are the values checked on 25 Dec 2026.
