# Architecture Standards — Steering

## Stack (Locked)
- React 18 · TypeScript 5 strict · Vite 4.5.14 · Rollup 3 · Tailwind 3
- Vitest 3.2.7 · @testing-library/react

## Module Layout
- `src/types/` — all interfaces and enums
- `src/utils/` — pure functions, no React imports
- `src/hooks/` — React state, useXxx naming
- `src/components/<Feature>/` — one folder per feature
- `tests/utils/` — mirrors src/utils
- `tests/components/` — mirrors src/components

## Import Rules
- Always use `@/` path alias (never relative `../../`)
- No barrel `index.ts` files (causes circular dep risk)
- No `any` — ever

## Component Rules
- Named export `React.FC` (default only for App.tsx)
- No inline styles — Tailwind classes only
- Props interfaces above component in same file

## State Rules
- No prop drilling past 2 levels → lift to hook
- All cross-component state in `src/hooks/`
- No global store — hooks suffice for this app size

## Performance
- `React.memo` on OpportunityCard (re-renders on every filter change)
- `useMemo` for filtered/sorted list in useFilters
- `useCallback` for handlers passed as props
