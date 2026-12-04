# Recovery Protocol — Steering

## Known Environment Constraints (Do Not Re-Diagnose)

| Constraint | Symptom | Resolution |
|------------|---------|------------|
| Rollup 4 blocked | ERR_DLOPEN_FAILED on rollup.win32-x64-msvc.node | Use Vite 4 + rollup@3.30.0 — already in package.json |
| Port-binding blocked | npx vite preview/dev fails in agent | User runs manually in terminal |
| PowerShell `&&` | Invalid statement separator | Use `;` instead |
| PowerShell ternary | Unexpected token `?` | Use if/else block |
| npm timeout | 60s default insufficient for install | Set timeout to 180000 |

## Error Recovery Steps
1. Read the FULL error — never guess from partial output
2. Check DECISION_LOG.md — may already be solved
3. One targeted fix attempt
4. `npm test` — full regression
5. `npx tsc --noEmit` — type check
6. If still failing after 2 attempts:
   - Record in PROJECT_STATUS.md under Known Blockers
   - Continue next task

## Dependency Recovery
If `node_modules` is corrupt or mismatched:
```powershell
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force
npm install
```
Then verify versions match PROJECT_STATUS.md locked versions.

## Git Recovery
If uncommitted changes are accidentally lost:
- Check if files still exist on disk (Kiro writes are durable)
- Never use `git reset --hard` — always check diff first

## Build Recovery
If build fails after a code change:
- Run `npx tsc --noEmit` first to isolate TypeScript errors
- Fix TS errors before attempting `npm run build`
- If Vite fails but TS passes: check for curly quotes in strings, JSX syntax
