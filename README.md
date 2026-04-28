# Algorithm Visualizer

Interactive algorithm visualizations built with Next.js, React, and TypeScript.

This project helps you understand algorithm behavior step by step through animated runs, pseudocode, and runtime stats.

## Features

- Interactive visualizers for sorting, pathfinding, and graph algorithms
- Step, play, pause, reset, and speed controls
- Live status narration and pseudocode panels
- Algorithm info cards (complexity, tradeoffs, and usage notes)
- English and Spanish localization (`en`, `es`)
- Responsive UI with theme support

## Implemented Algorithms

### Sorting

- Bubble Sort
- Insertion Sort
- Selection Sort
- Merge Sort
- Quick Sort
- Heap Sort

### Pathfinding

- Breadth-First Search (BFS)
- Depth-First Search (DFS)
- Dijkstra
- A*

### Graph

- Prim's Minimum Spanning Tree
- Kruskal's Minimum Spanning Tree
- Topological Sort

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- `next-intl` for localization
- `framer-motion` for animations

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` - start local development server
- `npm run build` - create production build
- `npm run start` - run production build locally
- `npm run lint` - run ESLint
- `npm run typecheck` - run TypeScript checks
- `npm run check` - run lint + typecheck

## Project Structure

```text
app/                # Next.js app routes and layouts
components/         # UI and visualizer components
hooks/              # Run/playback hooks per algorithm family
lib/                # Core algorithm implementations and runners
messages/           # i18n message catalogs (en, es)
i18n/               # Locale routing and request config
public/             # Static assets
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Run `npm run check` and verify behavior locally
4. Open a pull request with a clear summary

## Maintenance

This project is intended to be easy to resume after long pauses.

### Quick Start (When You Return)

1. Update dependencies: `npm install`
2. Run health checks: `npm run check`
3. Start app locally: `npm run dev`

### Before Opening a PR

1. `npm run check`
2. Verify key flows manually:
- Sorting visualizer can play/pause/step
- Pathfinding visualizer can play/pause/step
- Graph visualizer can play/pause/step
- Locale switch works for `en` and `es`

### Dependency Hygiene

1. Review outdated packages: `npm outdated`
2. Apply safe updates intentionally (small batches preferred)
3. Re-run `npm run check` after each batch

### Version and Environment

- Required Node.js: `>=20`
- Required npm: `>=10`

If runtime behavior looks inconsistent, verify your versions first:

```bash
node -v
npm -v
```

### Suggested Cadence

- Every return: run Quick Start checklist
- Every 2-3 months: review dependency updates
- Before release: run `npm run build` and smoke test

## License

MIT - see [LICENSE](LICENSE).
