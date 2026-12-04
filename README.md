# 🎃 Deadline Guardian AI

> *"Don't let your opportunities vanish into the night."*

A Halloween-themed opportunity and deadline management application built for **Kiroween 2026 — Costume Contest**.

Track jobs, internships, hackathons, and competitions. Import from pasted email text. Never miss a deadline again.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📊 **Opportunity Dashboard** | Responsive grid with live countdown timers |
| 📧 **Email Import** | Paste email text; auto-extract dates, org, and action items |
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
- Node.js 18+ 
- npm 9+

### Installation

```bash
# Clone or open the workspace
cd deadline-guardian-ai

# Install dependencies
npm install

# Start development server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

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
1. Copy any email about a job, hackathon, or scholarship
2. Click **📧 Import Email**
3. Paste the email text into the textarea
4. Click **🧙 Parse Email** — fields auto-fill from the content
5. Click **✅ Import and Edit** to review in the form
6. Save to add to your dashboard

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
| Vite | 6 | Build tool and dev server |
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
- **No real email access:** Email parsing works on pasted text only
- **No external API calls:** All logic runs locally
- **No deployment:** Per competition rules, this app is not publicly deployed

### Known Development Dependency Vulnerabilities

`npm audit --omit=dev` reports **0 production vulnerabilities**. The built and served application is not affected.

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

This project was built for the **Kiroween 2026 Costume Contest** using **Kiro IDE**. 

Kiro's spec-driven development workflow was used throughout:

1. Specifications created first in `.kiro/specs/`
2. Incremental implementation guided by `tasks.md`
3. Steering file enforces code conventions
4. Kiro generated and reviewed code at each phase

See [`KIRO_USAGE.md`](./KIRO_USAGE.md) for the full breakdown of Kiro's role in this project.

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for full text.

---

## 🙏 Acknowledgments

- Halloween emoji from Unicode Standard
- Color inspiration from classic horror aesthetics
- Font: [Creepster](https://fonts.google.com/specimen/Creepster) via Google Fonts
- Built with [Kiro](https://kiro.dev) — the agentic AI development assistant
