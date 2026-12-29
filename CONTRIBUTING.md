# Contributing to RoboAtlas

RoboAtlas is an open wiki for robotics stacks, domains, papers, and tools. Corrections are welcome when a recorded fact is wrong.

## What belongs here

- A stack, course, paper, or tool with a public URL that can be checked
- A license, ROS release, or activity correction with a source
- A clearer summary that stays technical and short

Do not add invented star counts, street prices, hardware trials, or copied book and paper text.

## How to propose a change

1. Edit the matching file under `src/data/`.
2. Keep every catalog stack. Mark a dead or archived project instead of deleting its history.
3. Run `npm run validate` and `npm run build`.
4. Refresh the separate catalog with `npm --prefix catalog run sync && npm --prefix catalog run check`. Landmark papers live in `src/data/feeds.json` and `catalog/data/papers.json`. Sync copies that list and must not drop it.
5. Open a pull request that names the source URL for each changed fact.

## Licenses

- Code, UI, schemas, and scripts: MIT (`LICENSE`)
- Curated wiki articles and the structured dataset: CC BY-SA 4.0 (`LICENSE-CONTENT`)

## Local checks

```bash
npm install
npm run ingest
npm run validate
npm run dev
```

`npm run ingest` refreshes public arXiv `cs.RO` metadata and rechecks catalog GitHub URLs. It stores titles, authors, dates, and links. It does not copy paper abstracts.
