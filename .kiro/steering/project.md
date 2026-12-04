# Deadline Guardian AI — Project Steering

## Project Identity
This is a Kiroween 2026 Costume Contest entry built with React + TypeScript + Vite + Tailwind CSS.

## Code Conventions
- All TypeScript files use strict mode; never use `any`
- Component files export a named React.FC, not default exports (except App.tsx for Vite compatibility)
- Tailwind classes only — no inline styles, no external CSS modules
- Halloween color tokens from tailwind.config.js: use `haunt-*`, `spook-*`, `ghost-*`, `blood`, `pumpkin`, `cauldron`, `moonbeam`
- Path aliases: use `@/` for imports from `src/`

## Architecture Principles
- No backend, no API calls, no credentials. LocalStorage only.
- Business logic in `src/utils/`, not in components
- Hooks in `src/hooks/` are the only place React state lives at scale
- Tests live in `tests/` mirroring `src/` structure

## Naming
- Components: PascalCase files and exports
- Hooks: camelCase starting with `use`
- Utilities: camelCase functions
- Types: PascalCase interfaces and enums

## Competition Requirements (Do Not Violate)
- No real email account access
- No credential storage
- No deployment without user approval
- Document actual Kiro usage in KIRO_USAGE.md
