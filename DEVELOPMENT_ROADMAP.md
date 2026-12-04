# DEVELOPMENT_ROADMAP.md

**Deadline:** December 5, 2026, 03:30 AM IST  
**Competition:** Kiroween 2026 — Costume Contest

---

## Phase 4 Pro — Premium Command Center (Complete)

### 4.1 App Navigation Shell
- Tabbed navigation: Dashboard | Analytics | Calendar
- Active tab state in URL hash (no router dep needed)
- Keyboard-accessible tab bar

### 4.2 Analytics Panel
- Priority distribution: horizontal bar chart (pure CSS/SVG, no chart lib)
- Status funnel: submitted → interview → accepted rate
- Type breakdown: opportunity counts by category
- Deadline velocity: opportunities expiring this week vs next
- All computed from existing `useFilters` counts — no new data

### 4.3 Calendar View
- Monthly grid calendar
- Deadlines plotted as color-coded dots on deadline days
- Click day → show opportunities due that day
- Navigate prev/next month
- Today highlighted

### 4.4 Email Autopilot Enhancements (Phase 4B)
- Bulk paste and plain-text file input, confidence and action review, duplicate exclusion, and selective import
- Five synthetic samples and a **From email** badge on imported cards
- See [CODEX_RECOVERY.md](./CODEX_RECOVERY.md) for verification

### 4.5 Command Center Header
- Global stats bar: total / critical / submitted / accepted counts
- Live clock showing current date/time

---

## Phase 5 — Competition Polish (After Phase 4)

- Keyboard shortcuts (N = new, E = import email, F = focus search)
- Print/export to PDF summary
- Final README update with screenshots description
- SUBMISSION_CHECKLIST.md final pass
- Git tag v1.0.0

---

## Explicitly Out of Scope

- Real Gmail/OAuth integration (competition rule)
- Backend / database / cloud sync
- Mobile native app
- Paid APIs of any kind
- Deployment (requires approval)
