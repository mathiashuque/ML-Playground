# Algorithms Playground

A bilingual, interactive lab for understanding algorithms by running them.
Nineteen demos cover sorting, pathfinding, graphs and machine learning, each
implemented from scratch and shown step by step instead of calling a library.

**[Live demo →](https://algorithms-playground.mathiashuque.dev/)**

## Demos

| Sorting | Pathfinding | Graphs | Machine learning |
| --- | --- | --- | --- |
| Bubble sort | Breadth-first search | Prim | Linear regression |
| Selection sort | Depth-first search | Kruskal | KNN |
| Insertion sort | Dijkstra | Topological sort | Decision tree |
| Merge sort | A* | | Logistic regression |
| Quick sort | | | K-Means |
| Heap sort | | | TF-IDF similarity |

## Highlights

- **Step-by-step playback:** sorting, pathfinding and graph demos can be
  played, paused and stepped both ways, with a status line for every step and
  highlighted pseudocode.
- **Machine learning from first principles:** OLS and gradient descent, CART,
  Lloyd's algorithm with k-means++, and a full TF-IDF pipeline.
- **Shareable state:** machine learning demos keep their dataset and settings
  in the URL, so a view can be bookmarked exactly as seen.
- **Spanish and English**, light and dark themes, and one shared glossary.
- **Tested:** unit tests for every algorithm, interaction tests for the UI,
  and end-to-end and visual regression tests.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 ·
Vitest · Playwright

## Getting started

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |
| `npm test` | Unit and interaction tests |
| `npm run test:e2e` | Playwright suite against a production build |
| `npm run budget:bundle` | Compare bundle sizes with the saved baseline |

## Project structure

```text
src/
  app/[lang]/             # Localized routes: home, catalog, demos, fundamentals, glossary
  components/demos/       # Machine learning demos, one folder each
  components/visualizer/  # Sorting, pathfinding and graph screens
  data/                   # Catalog and glossary
  lib/{sorting,pathfinding,graph}/  # Step-by-step algorithms, no UI imports
  lib/ml/                 # Machine learning algorithms, no UI imports
  lib/hooks/              # Playback state
  i18n/                   # Dictionaries and visualizer messages
```

To add a step-by-step algorithm, add its generator under `src/lib/<family>/algorithms/`,
its text to `src/i18n/messages/{es,en}/<family>.json`, its catalog entry to
`src/data/demos.ts`, and one line to `src/components/demos/registry.tsx`.

## History

This project joins two earlier ones, ML Playground and Algorithm Visualizer.
Old links redirect here, and both git histories are preserved in this repository.

## License

Source-available for review and learning. See [LICENSE](./LICENSE):
redistribution and commercial use need permission.
