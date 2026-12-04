# DECISION_LOG.md

Decisions made during development. Read before changing architecture.

---

## D001 — Vite 4 instead of Vite 6
**Date:** 2025-06-01  
**Decision:** Pin to Vite 4.5.14 + Rollup 3.30.0  
**Reason:** Vite 6 uses Rollup 4 which requires a pre-compiled `.node` native binary. This binary is blocked by the Windows Application Control policy on the development machine (ERR_DLOPEN_FAILED). Vite 4 uses Rollup 3 (pure JavaScript) and builds successfully.  
**Trade-off:** 9 dev-only CVEs remain (tinypool RCE, esbuild CORS). None affect the built application. `npm audit --omit=dev` = 0.  
**Do not re-diagnose or attempt to upgrade** without first confirming the AppControl policy has changed.

---

## D002 — Math.floor for priority calculation
**Date:** 2025-06-01  
**Decision:** Use `Math.floor` (not `Math.ceil`) for days-remaining calculation  
**Reason:** `Math.ceil` caused boundary off-by-one: a deadline at 23:59 exactly 3 days from now (with current time at noon) gives 3d 11h = ceil → 4, wrongly classifying as HIGH instead of CRITICAL. `Math.floor` correctly returns 3.  
**Tests:** `priorityCalculator.test.ts` boundary tests verify this.

---

## D003 — pickBestDate sorts its input
**Date:** 2025-06-01  
**Decision:** `pickBestDate()` in `dateExtractor.ts` sorts the dates array before selecting  
**Reason:** `extractDates()` returns a sorted array, but `pickBestDate` is a public function called directly in tests with unsorted input. Without internal sorting, the function returned the wrong date.

---

## D004 — No chart library
**Date:** 2025-06-01  
**Decision:** Implement analytics charts as pure CSS/SVG, no recharts/chart.js  
**Reason:** Adding a chart library would pull in a significant dependency, risk Rollup compatibility issues (D001), and bloat the bundle. The analytics data is simple enough for hand-crafted bars and SVG arcs.

---

## D005 — No React Router
**Date:** 2025-06-01  
**Decision:** Tab navigation via URL hash + local state, not React Router  
**Reason:** React Router is unnecessary for 3 tabs in a single-page static app. Hash-based navigation gives shareable tab URLs with zero dependency cost and no Rollup complications.

---

## D006 — localStorage only
**Date:** 2025-06-01  
**Decision:** All persistence via browser localStorage, no backend  
**Reason:** Competition rules forbid real credentials. Client-only approach is simpler, more private, and matches the brief.

---

## D007 — Tailwind class names in JS bundle (not purged)
**Date:** 2025-06-01  
**Decision:** Tailwind purge is configured to scan `src/**/*.{js,ts,jsx,tsx}` and `index.html`  
**Reason:** Dynamic class construction (e.g. template literals) could cause purge to remove needed classes. The CSS output of 23 kB gzipped is acceptable.
