# ML Playground

An interactive, from-scratch machine learning playground built with Next.js
and TypeScript. Six classic algorithms — linear regression, KNN, decision
trees, logistic regression, K-Means, and TF-IDF — implemented as pure
functions and paired with step-by-step visualizations, not black-box calls
to a library.

**[Live demo →](https://ml-playground.mathiashuque.dev/)**

## Highlights

- **Algorithms implemented from first principles** — OLS and gradient
  descent for regression, CART for decision trees, Lloyd's algorithm
  (with k-means++) for K-Means, a full TF-IDF + cosine similarity pipeline,
  no scikit-learn or ml.js under the hood.
- **Reproducible by URL** — every dataset, hyperparameter, and interaction
  state is encoded in the query string, so any view can be shared or
  bookmarked exactly as seen.
- **Step-by-step visualizations** — SVG-based charts that expose
  intermediate algorithm state (e.g. K-Means assignment vs. update phases,
  decision boundaries, loss curves) instead of just a final result.
- **Bilingual (ES/EN)** — full app localization via the Next.js App Router.
- **Tested** — unit tests for every algorithm and interaction tests for the
  UI (Vitest + Testing Library), plus end-to-end and visual regression
  coverage (Playwright).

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
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run unit/interaction tests |
| `npm run test:e2e` | Run the Playwright E2E suite against a production build |

## Project structure

```text
src/
  app/[lang]/          # Localized routes: catalog, demo pages, fundamentals, glossary
  components/demos/    # One self-contained folder per demo (algorithm UI)
  lib/ml/              # Pure algorithm implementations (no framework deps)
  lib/params/          # URL state schemas per demo
  lib/viz/             # Chart scales, ticks, and SVG utilities
  i18n/                # Locale dictionaries and routing
```

## License

This project is source-available for portfolio review purposes. See
[LICENSE](./LICENSE) — non-commercial viewing only, no redistribution or
modification without permission.
