<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Working efficiently in this repo

This is a small, single-package Next.js app (client-side ML demos: decision tree, k-means, KNN, regression, TF-IDF). Most tasks touch one or two files under `src/`. Optimize for low token/subagent overhead:

- **Don't spawn subagents for routine work.** Reading a component, tracing a prop, or finding a function in `src/` is a 1-2 grep/read job — do it directly. Only use the `Explore` agent when a search would otherwise take more than ~3 back-and-forth lookups (e.g. an unfamiliar cross-cutting concern), and only use `general-purpose`/other agents when a task is genuinely independent and parallelizable, not as a default delegation habit.
- **Keep context small.** Prefer `Read` with a narrow `offset`/`limit` over reading whole files when you already know the region you need. Don't re-read files you just edited (Edit/Write already confirms success). `/compact` mid-task and `/clear` between unrelated tasks rather than letting one session accumulate unrelated history.
- **Avoid `/run` unless the change needs live browser verification.** For most fixes here (logic in `src/lib/ml/*`, param handling in `src/lib/params/*`), the existing test suites (`*.test.ts`) are sufficient verification — run the relevant test file directly instead of booting the app. Reserve `/run` for actual UI/visual changes under `src/components/demos/*` or `src/app/*`.
- **Prefer direct tool calls over agent delegation** for single-file edits, running a specific test file, or checking `git status`/`git diff` — these don't need a subagent round-trip.
