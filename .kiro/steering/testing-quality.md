# Testing & Quality — Steering

## Test Stack
- Vitest 3.2.7 + @testing-library/react + jsdom
- Setup: tests/setup.ts (localStorage mock, @testing-library/jest-dom)

## Coverage Targets
- Utils: 100% — pure functions, fully testable
- Hooks: key paths covered
- Components: critical rendering and interaction paths

## Test File Naming
- `tests/utils/<name>.test.ts` mirrors `src/utils/<name>.ts`
- `tests/components/<Name>.test.tsx` mirrors component files

## Test Writing Rules
- Use fixed `const NOW = new Date('...')` — never `new Date()` in tests
- Test boundary conditions, not just happy paths
- One assertion per `it()` where possible
- Use `describe` blocks to group related cases
- Always `beforeEach(() => localStorage.clear())`

## CI Checklist (run before every commit)
```
npm test          # 67+ tests, 0 failures
npx tsc --noEmit  # 0 errors
npm run build     # clean build, check output sizes
npm audit --omit=dev  # 0 production vulnerabilities
```

## Regression Rule
Any new feature must have at least one test.
Any bug fix must have a test that would have caught it.
Never mark a task complete without tests passing.
