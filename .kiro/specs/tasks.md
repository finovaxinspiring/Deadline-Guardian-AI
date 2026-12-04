# Tasks: Deadline Guardian AI

**Last Updated:** 2025-06-01  
**Methodology:** Incremental spec-driven development

## Phase 1: Foundation Setup ✅
**Goal:** Create project scaffold, configuration, and type definitions.

### Task 1.1 — Initialize Vite + React + TypeScript project
- [x] Run `npm create vite@latest`
- [x] Install dependencies: React, TypeScript, Vite
- [x] Install dev dependencies: Vitest, @testing-library
- [x] Install Tailwind CSS and configure postcss

### Task 1.2 — Configure tooling
- [x] Configure Tailwind CSS (halloween theme colors)
- [x] Configure TypeScript (strict mode)
- [x] Configure Vitest
- [x] Configure ESLint (optional)
- [x] Set up path aliases in vite.config.ts

### Task 1.3 — Create TypeScript types
- [x] Create `src/types/index.ts`
- [x] Define Opportunity interface
- [x] Define OpportunityType enum
- [x] Define ApplicationStatus enum
- [x] Define Priority enum
- [x] Define FilterState interface

### Task 1.4 — Create base styles
- [x] Set up `src/index.css` with Tailwind directives
- [x] Add Halloween custom CSS variables
- [x] Add custom font imports
- [x] Add base component classes

---

## Phase 2: Core Business Logic ✅
**Goal:** Implement utilities for data management, parsing, and calculations.

### Task 2.1 — localStorage utilities
- [x] Create `src/utils/localStorage.ts`
- [x] Implement `saveOpportunities(opportunities: Opportunity[]): void`
- [x] Implement `loadOpportunities(): Opportunity[]`
- [x] Implement `generateId(): string`
- [x] Handle QuotaExceededError
- [x] Handle data validation on load

### Task 2.2 — Priority calculator
- [x] Create `src/utils/priorityCalculator.ts`
- [x] Implement `calculatePriority(deadline: string): Priority`
- [x] Write unit tests in `tests/utils/priorityCalculator.test.ts`

### Task 2.3 — Date extractor
- [x] Create `src/utils/dateExtractor.ts`
- [x] Implement `extractDates(text: string): Date[]`
- [x] Handle formats: MM/DD/YYYY, DD-MM-YYYY, Month DD YYYY
- [x] Handle relative dates: "in 3 days", "next week", "by Friday"
- [x] Write unit tests in `tests/utils/dateExtractor.test.ts`

### Task 2.4 — Email parser
- [x] Create `src/utils/emailParser.ts`
- [x] Implement `parseEmailText(text: string): Partial<Opportunity>`
- [x] Extract title/subject
- [x] Extract organization name
- [x] Extract dates (use dateExtractor)
- [x] Extract opportunity type
- [x] Extract action items
- [x] Write unit tests in `tests/utils/emailParser.test.ts`

### Task 2.5 — Demo data generator
- [x] Create `src/utils/demoDataGenerator.ts`
- [x] Generate 15 realistic opportunities
- [x] Distribute across priority levels (critical, high, medium, low)
- [x] Include all opportunity types
- [x] Include various statuses
- [x] Use realistic company/event names

---

## Phase 3: React Hooks ✅
**Goal:** Create reusable state management hooks.

### Task 3.1 — useLocalStorage hook
- [x] Create `src/hooks/useLocalStorage.ts`
- [x] Generic hook for any serializable value
- [x] Auto-sync to localStorage on change
- [x] Load initial value from localStorage

### Task 3.2 — useOpportunities hook
- [x] Create `src/hooks/useOpportunities.ts`
- [x] Add, edit, delete operations
- [x] Load from localStorage on mount
- [x] Auto-save on every change
- [x] Load demo data if no saved data

### Task 3.3 — useFilters hook
- [x] Create `src/hooks/useFilters.ts`
- [x] Manage FilterState
- [x] Compute filtered and sorted list
- [x] Reset filters function

### Task 3.4 — useCountdown hook
- [x] Create `src/hooks/useCountdown.ts`
- [x] Take deadline string as input
- [x] Return formatted countdown string
- [x] Update every minute using setInterval
- [x] Handle past deadlines

---

## Phase 4: UI Components ✅
**Goal:** Build all React components with Halloween theme.

### Task 4.1 — Common components
- [x] `src/components/common/Button.tsx`
- [x] `src/components/common/Modal.tsx`
- [x] `src/components/common/Header.tsx`
- [x] `src/components/common/Footer.tsx`

### Task 4.2 — Opportunity Card
- [x] `src/components/Dashboard/OpportunityCard.tsx`
- [x] Display title, organization, deadline
- [x] Countdown timer (use useCountdown)
- [x] Priority badge (colored by priority)
- [x] Status badge
- [x] Type badge
- [x] Action items list (collapsed by default)
- [x] Edit and delete buttons

### Task 4.3 — Opportunity Grid
- [x] `src/components/Dashboard/OpportunityGrid.tsx`
- [x] Responsive grid (1/2/3/4 columns)
- [x] Empty state component
- [x] Loading state

### Task 4.4 — Search & Filters
- [x] `src/components/SearchFilters/SearchFilters.tsx`
- [x] Search input with debounce
- [x] Type filter (checkboxes)
- [x] Status filter (checkboxes)
- [x] Priority filter (checkboxes)
- [x] Sort dropdown
- [x] Clear filters button
- [x] Active filter badges

### Task 4.5 — Email Import Modal
- [x] `src/components/EmailImport/EmailImportModal.tsx`
- [x] Paste textarea
- [x] Parse button
- [x] Preview of parsed results
- [x] Editable form fields post-parse
- [x] Import / Cancel buttons

### Task 4.6 — Opportunity Form Modal
- [x] `src/components/OpportunityForm/OpportunityFormModal.tsx`
- [x] All Opportunity fields
- [x] Date/time input
- [x] Type selector
- [x] Status selector
- [x] Priority selector (or auto)
- [x] Required actions (add/remove)
- [x] Form validation
- [x] Save / Cancel buttons

### Task 4.7 — Dashboard
- [x] `src/components/Dashboard/Dashboard.tsx`
- [x] Integrate SearchFilters
- [x] Integrate OpportunityGrid
- [x] Load demo data button
- [x] Add opportunity button
- [x] Import email button
- [x] Stats bar (totals by priority)

---

## Phase 5: Integration and Polish ✅
**Goal:** Wire everything together, polish UX.

### Task 5.1 — App.tsx
- [x] Set up providers
- [x] Import all components
- [x] Handle modal state
- [x] Responsive layout

### Task 5.2 — Halloween decorations
- [x] Animated header with bats/pumpkins
- [x] Card hover effects
- [x] Priority glow effects
- [x] Ghost empty state illustration

### Task 5.3 — Manual testing
- [x] All workflows from requirements
- [x] Mobile responsiveness
- [x] localStorage persistence
- [x] Error cases

---

## Phase 6: Tests and Documentation ✅
**Goal:** Complete test suite and project documentation.

### Task 6.1 — Automated tests
- [x] Priority calculator tests (15 tests)
- [x] Date extractor tests (16 tests)
- [x] Email parser tests (15 tests)
- [x] localStorage utility tests (11 tests)
- [x] displayHelpers tests (10 tests)
- [x] **All 67 tests pass — Vitest 3.2.7**

### Task 6.2 — README.md
- [x] Project description
- [x] Screenshot / demo instructions
- [x] Setup and development instructions
- [x] Feature list
- [x] Tech stack
- [x] Competition context (Kiroween)
- [x] License section
- [x] Known dev-dependency vulnerabilities (honest, with CVE table)

### Task 6.3 — KIRO_USAGE.md
- [x] Document actual Kiro commands used
- [x] Document spec-driven workflow
- [x] Document generated files
- [x] Actual test results recorded
- [x] Build blocker (Rollup native binary) and resolution documented

### Task 6.4 — LICENSE
- [x] MIT License file

### Task 6.5 — Final verification
- [x] `npm run build` completes without errors — vite v4.5.14, 52 modules, 196 kB JS + 23 kB CSS
- [x] `npm test` — 67/67 pass
- [x] No TypeScript errors (`tsc --noEmit` exit 0)
- [x] `npm audit --omit=dev` — 0 production vulnerabilities
- [x] Dev vulnerabilities documented honestly in README
- [x] `npx vite preview` — served at http://localhost:4173

---

## Status Legend
- [x] Complete
- [ ] Not started / In progress

## Notes
- Task execution follows requirements.md and design.md
- Each phase delivers a runnable state
- Tests are written alongside implementation (not after)
- Kiro is used for spec creation, code generation, and verification
