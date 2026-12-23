# Testing DraftLens

Zero dependencies: you need only Node.js (any recent LTS). No `npm install`,
no browser, no network.

## Adapter tests (fast, ~seconds)

```bash
node tests/grid-adapter.test.js
```

Covers `grid-adapter.js`: nested/flat/CSV/JSON-string inputs, field-name
tolerance, team mapping (sides are never guessed), out-of-pool champion
reporting, source labelling (synthetic can never be relabelled GRID
recorded), draft-shape warnings, and an integration check that the CSV the
adapter emits for the bundled synthetic sample imports cleanly through
`index.html`'s real `importCsv` — including the out-of-pool champion joining
the pool via its recorded role. It also asserts the adapter's bundled
75-champion pool still equals `index.html`'s `CHAMPS`, so the two cannot
drift apart silently.

## Headless page tests (slow, several minutes)

```bash
node tests/headless.test.js
```

Extracts the page `<script>` from `index.html`, runs it against a minimal
DOM stub, and asserts the draft engine, Fearless locking, Bo5 simulation
(including seeded stress series), scoring breakdowns, every CSV import
shape, plan JSON round-trips, autosave behaviour and the scouting report.
Expect it to take a few minutes on a single core; the final line prints
`N/N assertions passed` and the exit code is non-zero on any failure.

## What the tests do not cover

- Real-browser rendering: layout, drag-and-drop, print styles and
  `localStorage` restore across browsers need a manual pass in a browser.
- Real GRID data: every fixture in this repo is synthetic and labelled as
  such. The adapter is built for GRID-style shapes, but no recorded GRID
  export has been run through it yet; the first real import should be
  checked against the adapter report (`--report report.json`) row by row.
- Model validity: scoring weights were tuned on synthetic draft states.
  The tests prove the maths does what the code says, not that the
  recommendations win real games.
