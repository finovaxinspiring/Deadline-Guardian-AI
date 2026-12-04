# Autonomous Engineering — Steering

Merged from AGENTS.md. Applied every session.

## Execution Order
1. Read PROJECT_STATUS.md, DEVELOPMENT_ROADMAP.md, DECISION_LOG.md
2. npm test — confirm green
3. Implement next roadmap item
4. Test, typecheck, build
5. Update PROJECT_STATUS.md
6. Git commit

## Decision Authority
Autonomous: code, tests, refactors, docs, bug fixes, local commits.  
Requires approval: deploy, publish, paid APIs, destructive ops, OAuth.

## Error Recovery
Read full error → identify root cause → one targeted fix → retest → if still failing, record in PROJECT_STATUS.md and continue next task.

## Never
- npm audit fix --force
- git reset --hard / git push --force
- Delete src files
- Add devDependencies without checking D001 (Rollup compatibility)
