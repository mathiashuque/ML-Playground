# Algorithm Visualizer

An interactive tool for exploring classic algorithms — step through sorting, pathfinding, and graph algorithms with live animations, pseudocode highlighting, and runtime stats.

Built with **Next.js**, **React**, **TypeScript**, and **Tailwind CSS**.

## Features

- Step, play, pause, reset, and speed controls for every algorithm
- Synchronized pseudocode panel and live status narration
- Complexity and tradeoff notes for each algorithm
- English and Spanish localization
- Responsive UI with light/dark theme support

## Algorithms

| Sorting | Pathfinding | Graph |
|---|---|---|
| Bubble Sort | Breadth-First Search | Prim's MST |
| Insertion Sort | Depth-First Search | Kruskal's MST |
| Selection Sort | Dijkstra | Topological Sort |
| Merge Sort | A* | |
| Quick Sort | | |
| Heap Sort | | |

## Tech Stack

- [Next.js](https://nextjs.org/) 16 (App Router) with React 19 and TypeScript
- Tailwind CSS 4
- `next-intl` for localization
- `framer-motion` for animation

## Getting Started

Requires Node.js 20+ and npm 10+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local dev server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run check` | Lint + typecheck |

## Project Structure

```text
app/          # Next.js app routes and layouts
components/   # UI and visualizer components
hooks/        # Playback/run hooks per algorithm family
lib/          # Algorithm implementations and runners
messages/     # i18n message catalogs (en, es)
i18n/         # Locale routing and request config
public/       # Static assets
```

## License

Source-available — see [LICENSE](./LICENSE). The code is public for review and
learning purposes; redistribution, modification for redistribution, and
commercial use are not permitted without permission.
