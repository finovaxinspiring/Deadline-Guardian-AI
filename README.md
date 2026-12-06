# 🎃 Deadline Guardian AI

## Try it as a judge

[Watch the project demonstration](https://youtu.be/aro1NR78UQQ)

The public build is available on GitHub Pages. [Launch Deadline Guardian AI](https://finovaxinspiring.github.io/Deadline-Guardian-AI/)

Use Node.js 24 and npm. From the repository root, run `npm ci` and `npm run dev`, then open the loopback URL printed by Vite. The app opens with example opportunities. Use a fresh browser profile or private window for a repeatable demo.

Open **Autopilot**, choose **Launch Autopilot**, and upload the fictional email batch. Select **Scan for Opportunities**. Expect four results, three deadlines, one likely duplicate, and two rows selected for import. Import those rows, then use **View Dashboard** to check their **From email** badges. The full walkthrough also covers the incomplete row and saved-record deduplication. [Fictional email batch](./demo/autopilot-batch.txt) · [Demo script](./DEMO_SCRIPT.md)

For a production preview, run `npm run build` followed by `npm run preview -- --host 127.0.0.1`. The competition release and owner publication steps are recorded in the submission handoff. [Submission handoff](./SUBMISSION.md)

> *"Don't let your opportunities vanish into the night."*

A Halloween-themed opportunity and deadline management application built for **Kiroween 2026 — Costume Contest**.

Track jobs, internships, hackathons, and competitions. Import from pasted email text. Stay organized and reduce the risk of missing important deadlines.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📊 **Opportunity Dashboard** | Responsive grid with live countdown timers |
| ⚡ **Email Autopilot** | Scan pasted emails or a plain-text file, review confidence and duplicates, then import selected opportunities |
| 🧙 **Intelligent Parsing** | Regex-based date and keyword extraction (no external AI APIs) |
| 🎃 **Priority Classification** | Auto-calculated: Critical ≤3d · High ≤7d · Medium ≤14d · Low |
| 💼 **Multi-Type Tracking** | Jobs, internships, hackathons, competitions, scholarships, fellowships |
| 🔍 **Search & Filters** | Real-time search, type/status/priority filters, custom date range |
| 📱 **Responsive Design** | Mobile-first, works on 320px to 4K |
| 🏚️ **Halloween Theme** | Dark purple/orange palette, spooky animations, cobweb accents |
| 💾 **LocalStorage** | All data stays in your browser — no account needed |
| 🎃 **Demo Data** | 15 realistic pre-loaded opportunities across all priority levels |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 24 with npm

### Installation

```bash
# From the repository root
npm ci

# Start development server
npm run dev
```

Open the loopback URL printed by Vite.

### Available Scripts

```bash
npm run dev          # Development server (Vite HMR)
npm run build        # Production build (TypeScript check + Vite bundle)
npm run preview      # Preview production build locally
npm run test         # Run all tests once (Vitest)
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
npm run typecheck    # TypeScript type check only
```

---

## 📋 Usage Guide

### Adding an Opportunity Manually
1. Click **✨ Add Opportunity**
2. Fill in title, organization, and deadline
3. Set type, status, and optional fields
4. Click **💾 Add Opportunity**

### Importing from Email
1. Open **Autopilot** and choose **Launch Autopilot**, or press **E**.
2. Paste one or more emails, choose synthetic samples, or upload a plain-text `.txt` or `.eml` file. Keep each email's headers or forwarded-message separator.
3. Select **Scan for Opportunities** and review extracted fields, confidence, deadlines, and actions. Likely duplicates in the paste or on the dashboard are excluded.
4. Import the selected rows together. Use the row's edit button to fill missing required fields before saving it individually.
5. Choose **View Dashboard** to see the imported cards marked **From email**.

Each scan supports up to 100 messages and 250,000 characters. Files may be up to 250 KB. For multipart, encoded, or HTML-only messages, paste the readable body. Parsing and duplicate detection use local heuristics, so review extracted fields before saving.

### Managing Opportunities
- **Quick Status Update:** Use the dropdown on each card
- **Edit:** Click ✏️ Edit on the card
- **Delete:** Click 🗑️ Delete on the card (with confirmation)
- **Expand Details:** Click "Show details" to see action items and notes

### Filters
- **Search:** Real-time full-text search across title, organization, and description
- **Priority filter:** Filter by Critical, High, Medium, Low
- **Type filter:** Jobs, Internships, Hackathons, etc.
- **Status filter:** Not Started, In Progress, Submitted, etc.
- **Deadline range:** This Week, This Month, or custom date range

---

## 🏗️ Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18 | UI framework |
| TypeScript | 5 | Type safety |
| Vite | 4.5.14 | Build tool and dev server |
| Tailwind CSS | 3 | Utility-first styling |
| Vitest | 3 | Unit testing |
| @testing-library/react | 16 | Component testing |
| jsdom | 26 | DOM environment for tests |

---

## 📁 Project Structure

```
deadline-guardian-ai/
├── .kiro/
│   ├── specs/
│   │   ├── requirements.md   # Feature requirements
│   │   ├── design.md         # Architecture and UI design
│   │   └── tasks.md          # Implementation task list
│   └── steering/
│       └── project.md        # Kiro code conventions
├── src/
│   ├── components/           # React components
│   │   ├── Dashboard/        # Main view components
│   │   ├── EmailImport/      # Email parsing modal
│   │   ├── OpportunityForm/  # Create/edit form modal
│   │   ├── SearchFilters/    # Filter and search UI
│   │   └── common/           # Shared: Button, Modal, Header, Footer
│   ├── hooks/                # Custom React hooks
│   ├── utils/                # Pure utility functions (parser, calculator, etc.)
│   ├── types/                # TypeScript interfaces and enums
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tests/
│   └── utils/                # Unit tests for all utilities
├── public/
│   └── pumpkin.svg
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── tailwind.config.js
├── tsconfig.json
├── README.md
├── LICENSE
└── KIRO_USAGE.md
```

---

## 🧪 Testing

Tests are written with Vitest and cover:

- **Priority calculator:** All threshold boundaries (Critical/High/Medium/Low), past deadlines, invalid input
- **Date extractor:** 9+ date formats, relative dates, deduplication, `pickBestDate` logic
- **Email parser:** Subject extraction, org detection, type classification, action item parsing
- **localStorage utilities:** Save/load cycle, corruption handling, legacy format, ID uniqueness
- **Display helpers:** Countdown formatting, singular/plural, overdue labels

```bash
npm test
```

---

## 🔒 Privacy and Security

- **No backend:** All data stays in your browser's localStorage
- **No credentials:** No login, no account, no OAuth
- **Email privacy:** Processing occurs in the browser. Saved opportunities may include a short email excerpt in their description.
- **Browser-side processing:** Imported text stays in the browser. The page can request its display fonts from Google Fonts.
- **Hosting:** The public build is served by GitHub Pages. [Live site](https://finovaxinspiring.github.io/Deadline-Guardian-AI/)

### Known Development Dependency Vulnerabilities

`npm audit --omit=dev` reports **0 production vulnerabilities**. This audit covers production dependencies only and does not guarantee the absence of security issues.

`npm audit` (all deps) reports 9 findings, all in dev-only test tooling:

| Package | Severity | CVE / Advisory | Scope |
|---------|----------|----------------|-------|
| tinypool ≤2.1.1 | **Critical** | GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr — Prototype Pollution RCE in worker options | Dev only (Vitest worker) |
| @vitest/mocker ≤4.1.11 | **Moderate** | GHSA-82fw-gwwq-j7x9 Path Traversal, GHSA-qxg6-89mg-rqv8 Code injection | Dev only (Vitest mock) |
| vitest ≤4.1.10 | **Critical** | Depends on vulnerable @vitest/mocker | Dev only |
| esbuild ≤0.24.2 | **Moderate** | GHSA-67mh-4wv8-2f99 — dev server allows cross-origin requests | Dev server only |
| vite ≤6.4.3 | **High** | Vite middleware public-dir filename bypass (esbuild transitive) | Dev server only |
| glob, minimatch, test-exclude | **Moderate** | DoS / AbortSignal bypass | Dev only (coverage) |

**Why these are not patched:** The fix for tinypool/mocker requires Vitest 5+, which requires Vite 6+. Vite 6 uses Rollup 4's native `.node` pre-compiled binary, which is blocked by an Application Control policy on this machine. Vite 4 (Rollup 3, pure JS) is the highest version that builds successfully in this environment.

**Risk assessment:** All critical/high findings are exploitable only by an attacker who can already execute code on the developer's machine (tinypool worker RCE requires crafted test input) or who can inject JS into a browser tab open alongside the dev server (esbuild CORS). Neither applies in production — the built static files in `dist/` contain none of this tooling. Do not run `npm run dev` on an untrusted network.

---

## 🎃 Kiroween 2026 — Competition Context

This project was built for the **Kiroween 2026 Costume Contest** using Kiro CLI, with a Codex-assisted Phase 4B recovery.

Kiro's spec-driven development workflow established the project:

1. Specifications created first in `.kiro/specs/`
2. Incremental implementation guided by `tasks.md`
3. Steering file enforces code conventions
4. Kiro implemented the original application and started Autopilot

See [`KIRO_USAGE.md`](./KIRO_USAGE.md) for the historical Kiro record and [`CODEX_RECOVERY.md`](./CODEX_RECOVERY.md) for the Phase 4B handoff.

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for full text.

---

## 🙏 Acknowledgments

- Halloween emoji from Unicode Standard
- Color inspiration from classic horror aesthetics
- Font: [Creepster](https://fonts.google.com/specimen/Creepster) via Google Fonts
- Built with [Kiro](https://kiro.dev) — the agentic AI development assistant
