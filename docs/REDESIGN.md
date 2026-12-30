# RoboAtlas redesign

RoboAtlas is an open catalog of robotics stacks, free books, papers, lab recipes, and browser-local tools. This redesign keeps that catalog intact and rebuilds the reading experience around six destinations: Home, Domains, Library, Lab, Tools, and About.

The visual references are the calm organization of ivyleaguefree.online (counted tabs, grouped search, a physical shelf) and zerouni.study (minimal header, one search, one row of filters, uniform cards), plus the hands-on lab pattern of robotbuildlab.dev (mode rail, 3D machine, assembly, wiring, BOM, PID). RoboAtlas keeps its own identity: warm paper, ink type, brass and teal, and every interactive object tied back to a catalog record. There are no account gates, unlock walls, or follow-to-open steps.

## Information architecture

Primary navigation is exactly: **Home · Domains · Library · Lab · Tools · About**, plus one global search. `/` opens search. Results stay grouped: stacks, books, domains, lab, papers, paths, tools.

| Section | Route | What lives here |
| --- | --- | --- |
| Home | `/` | Hero, live counts, six domain cards, featured recipe, shelf preview, latest papers |
| Domains | `/domains`, `/domains/[slug]` | Index of Core, Ground, Air, Water, Space, Humanoids. Each domain page lists every stack in that group, plus books, landmark and recent papers, learning paths, guides, and lab recipes |
| Library | `/library`, `/library/[book]` | Free, legally hosted books on a physical shelf. Courses, docs, and starter projects remain as a second shelf of records |
| Lab | `/lab`, `/lab/[recipe]`, `/labs/[kind]` | Recipe index, then a studio: explore, assemble, wire, BOM, PID, build steps, catalog links |
| Tools | `/tools` | Workbench calculators and checkers in one grid |
| About | `/about` | Mission, maintenance, contributing, both GitHub repos, maintainer |

Existing URLs stay reachable. Moved URLs redirect:

- `/explore` → `/domains`
- `/workbench` → `/tools`
- `/catalog` → `/domains`
- `/wiki` → `/domains`
- `/learn` stays, and is also listed from Domains and Library
- `/wiki/papers` and `/wiki/papers/landmark` stay, and papers also appear on Home and each Domain
- `/resources/[slug]`, `/guides/[slug]`, `/learn/[slug]`, `/labs/[kind]` stay

Nothing in the 191-stack catalog is reachable only from a retired nav item. Domain pages list every resource whose `domain_group` matches, including Core.

## Design system

### Type

- Display: Fraunces, for page titles and book spines
- UI: Source Sans 3, for body, nav, and cards
- Data: IBM Plex Mono, for counts, licenses, and keyboard hints

Scale: 12 / 14 / 16 / 18 / 22 / 32 / 48. Body line-height 1.55. Titles track slightly tight.

### Color

Light mode is warm paper (`#f4f0e6`) with ink (`#1b1d22`), card (`#fffdf8`), teal primary (`#0f4c5c`), and brass (`#a67c42`). Dark mode is charcoal paper (`#14171c`) with the same brass, and a lighter teal for links. Domain accents stay quiet: Core slate, Ground olive, Air sky, Water teal, Space indigo, Humanoids clay.

### Space and shape

4 px base. Page gutter 16 px at 360 px, 24 px from 768 px. Cards use 14 px radius, 1 px border, and a short shadow. Buttons are 40 px tall. The header is 60 px and sticky.

### Motion

Default transitions are 160–220 ms, transform and opacity only. Reduced motion replaces 3D book and lab motion with instant state changes. Heavy 3D and the book reader load only on the pages that need them.

### States

Empty filters show a short sentence and a clear-filters action. Loading uses a reserved-height skeleton, not a spinner in the middle of the page. Focus rings stay visible. Hit targets stay at least 40 px.

## Page wireframes

### Home

A quiet hero: wordmark line, one sentence on what RoboAtlas is, live counts for stacks, books, papers, recipes, and domains, then two actions (open Domains, open Library). Below that, six equal domain cards. Then a featured lab recipe with time, difficulty, and BOM totals. Then a short shelf of featured books. Then the latest papers. The page stays one column on a phone and a calm two- or three-column grid on a desktop.

### Domains

The index is six cards with stack counts and a one-line scope. A domain page opens with the domain name, physics notes, and a sticky filter row: type tabs with counts, sort, and card/table toggle. The stack list is the full `domain_group` set. Further down: free books for that domain, landmark papers, recent papers, learning paths, guides, and lab recipes. Core uses the same template, with shared middleware and simulation as its scope.

### Library

A reading-room header, then sticky tabs with counts: All, then each shelf (Mechanics, Planning, Control, Perception, Learning, Math, Software). Search filters spines in place. Shelves are wooden boards. Each book is a generated spine: title, authors, level, no copyrighted cover art. Hover lifts the spine. Selecting a book runs the open sequence described below. A second band under the shelves keeps courses, official docs, and starter projects from the existing library records.

### Lab

The lab index lists six recipes as uniform cards, then the five 3D bays. A recipe studio uses a left mode rail: Explore, Assemble, Wire, BOM, PID, Build. The center is a 3D machine for that recipe’s domain. Explore orbits and selects parts. Assemble steps parts onto the bench. Wire lists the recipe wiring notes against the selected part. BOM totals cost, mass, and power, and lets the reader drop optional parts. PID is a live second-order tuner. Build walks the recipe steps. Every part and software row links to a catalog stack, a paper, or a library book.

### Tools

A grid of the existing local instruments: compatibility, URDF, QoS, drive, pose, inertia, bandwidth, differential drive, UAV thrust, costmap, TF tree, card YAML, stack inspector, plus the PID tuner. Opening a card runs that tool on the same page.

### About

Mission, what the catalog checks, how to contribute, licenses, maintainer (Sai Dinesh Sarisa / SARISA Robotics), and links to the wiki and catalog repositories.

## Animation specs

### Shelf hover

Spine lifts 10 px on Y, 160 ms, ease-out. A tooltip shows title, authors, and license. Keyboard focus uses the same lift.

### Book open

1. The spine slides 28 px toward the reader (220 ms).
2. The book rotates from spine view to cover view (rotateY −90° → 0°, 380 ms).
3. The front cover opens around the left edge (rotateY 0° → −158°, 520 ms), revealing the first page.
4. The shelf dims. Focus moves into the reader dialog.

Reduced motion skips to the open spread.

### Page flip

Desktop shows a two-page spread. A click, swipe, or arrow key curls the turning page around the spine (rotateY 0° → −180°, 560 ms, with a moving highlight). Mobile shows one page and the same curl. Pages, in order: cover, about, what you will learn, who it is for, prerequisites, license, related stacks and recipes, read-free close. Escape closes the book and returns focus to the spine.

### Lab assemble

The next part flies from a 40 px offset into its assembled pose over 420 ms. Exploded view offsets each named mesh along its outward axis. Selecting a mesh highlights it and opens the part note.

## Library rules

A book is listed only when the official author, university, or publisher page hosts a free legal edition: open access, Creative Commons, or an author-hosted preprint. Publisher-only titles stay on domain notes and do not enter the shelf. Spine art is generated from data. Validation requires every shelf URL to answer successfully and every stack or recipe id on a book or lab record to resolve.

## Quality bar

Key pages should stay readable at 360 px, keep one search and one filter row, lazy-load 3D and the book reader, and pass lint, type check, validation, and the production build. Amplify keeps the existing `amplify.yml` and the route-pattern split.
