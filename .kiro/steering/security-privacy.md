# Security & Privacy — Steering

## Hard Rules (Competition + General)
- NO real Gmail or email account access
- NO OAuth flows, NO credential storage anywhere
- NO external API calls of any kind
- NO backend, NO database, NO cloud sync
- NO deployment without explicit user approval
- NO paid services or APIs

## Data Handling
- All user data stays in browser localStorage only
- Export is user-initiated JSON download (no network)
- Demo data is clearly labelled (isDemo: true)
- No PII collected, no analytics, no tracking

## Dependency Security
- Run `npm audit --omit=dev` before each release; must be 0
- Dev CVEs documented in README.md (honest disclosure)
- Do not `npm audit fix --force` — see D001
- Any new dependency: check for Rollup 3 compatibility first

## Input Handling
- Email parsing: regex only on pasted text, no code execution
- All user inputs sanitized before display (React handles XSS by default)
- localStorage values validated on load (see localStorage.ts isValidOpportunity)

## Future Gmail Integration (Deferred, Requires Approval)
- Would require: browser extension or separate OAuth app
- Must never store tokens in localStorage
- Must be opt-in with explicit user consent
- Not in scope for Kiroween submission
