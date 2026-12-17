# InternTrack — Internship Preparation & Pipeline Dashboard

A type-safe **Next.js + TypeScript + Tailwind CSS + Recharts** workspace for tracking DSA progress, competitive programming contest ratings, internship applications, and interview notes.

## Features
- **DSA Tracker:** Filterable problem log (difficulty, topic, search), status toggles (`Solved` / `Revisit`), and **Recharts** difficulty & topic distribution charts.
- **Contest Logger + Live Codeforces Sync:** Fetches real contest rating history via the public Codeforces API (`codeforces.com/api/user.rating`) and plots rating progression with `AreaChart`.
- **Application Pipeline Kanban:** Track applications across `Applied → OA → Interview → Offer → Rejected` with live OA/interview conversion metrics.
- **Interview Notes:** Searchable round-by-round notes (`DSA`, `Technical`, `System Design`, `HR`).
- **Local Persistence & JSON Portability:** Automatic `localStorage` persistence with schema-validated JSON backup export/import and **Vitest** unit tests.

## Development & Tests

```bash
npm install
npm run dev       # http://localhost:3001
npm test          # Vitest unit tests
npm run typecheck # Strict TypeScript check
npm run build:pages
```
