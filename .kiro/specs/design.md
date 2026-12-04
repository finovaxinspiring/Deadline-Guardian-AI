# Design Document: Deadline Guardian AI

**Version:** 1.0  
**Last Updated:** 2025-06-01  
**Status:** Final

---

## 1. Architecture Overview

### 1.1 System Architecture

```
┌─────────────────────────────────────────────┐
│          Browser (Client Only)              │
├─────────────────────────────────────────────┤
│  React Application (SPA)                    │
│  ┌────────────────────────────────────┐   │
│  │  UI Components Layer               │   │
│  │  - Dashboard                       │   │
│  │  - OpportunityCard                 │   │
│  │  - EmailImporter                   │   │
│  │  - SearchFilters                   │   │
│  │  - OpportunityForm                 │   │
│  └────────────────────────────────────┘   │
│  ┌────────────────────────────────────┐   │
│  │  State Management (React Hooks)    │   │
│  │  - useState, useReducer            │   │
│  │  - Custom hooks                    │   │
│  └────────────────────────────────────┘   │
│  ┌────────────────────────────────────┐   │
│  │  Business Logic Layer              │   │
│  │  - Email parser                    │   │
│  │  - Date extractor                  │   │
│  │  - Priority calculator             │   │
│  │  - Demo data generator             │   │
│  └────────────────────────────────────┘   │
│  ┌────────────────────────────────────┐   │
│  │  Data Layer (localStorage)         │   │
│  │  - CRUD operations                 │   │
│  │  - Data validation                 │   │
│  │  - Import/export                   │   │
│  └────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### 1.2 Technology Decisions

| Technology | Purpose | Justification |
|------------|---------|---------------|
| React 18 | UI framework | Component reusability, hooks, wide adoption |
| TypeScript | Type safety | Catch errors early, better IDE support |
| Vite | Build tool | Fast dev server, optimized production builds |
| Tailwind CSS | Styling | Rapid development, consistent design system |
| Vitest | Testing | Native Vite integration, Jest-compatible API |
| localStorage | Data persistence | Simple, no backend needed, sufficient for MVP |

---

## 2. Data Model

### 2.1 Core Entities

#### Opportunity

```typescript
interface Opportunity {
  id: string;                    // UUID v4
  title: string;                 // Required
  organization: string;          // Required
  deadline: string;              // ISO 8601 datetime
  type: OpportunityType;         // Required
  status: ApplicationStatus;     // Required
  priority: Priority;            // Auto-calculated or manual
  description: string;           // Optional
  requiredActions: string[];     // Array of action items
  sourceUrl?: string;            // Optional
  contactEmail?: string;         // Optional
  notes?: string;                // User notes
  createdAt: string;             // ISO 8601 datetime
  updatedAt: string;             // ISO 8601 datetime
  isPriorityManual: boolean;     // Track if user overrode auto priority
}
```

#### Enums

```typescript
enum OpportunityType {
  JOB = 'job',
  INTERNSHIP = 'internship',
  HACKATHON = 'hackathon',
  COMPETITION = 'competition',
  SCHOLARSHIP = 'scholarship',
  FELLOWSHIP = 'fellowship',
  OTHER = 'other'
}

enum ApplicationStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  SUBMITTED = 'submitted',
  INTERVIEW = 'interview',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn'
}

enum Priority {
  CRITICAL = 'critical',  // ≤ 3 days
  HIGH = 'high',          // 4-7 days
  MEDIUM = 'medium',      // 8-14 days
  LOW = 'low'             // > 14 days
}
```

### 2.2 localStorage Schema

**Key:** `deadline-guardian-opportunities`

**Structure:**
```typescript
interface StoredData {
  version: string;              // Data schema version (e.g., "1.0")
  opportunities: Opportunity[];
  lastModified: string;         // ISO 8601 datetime
}
```

### 2.3 Filter State

```typescript
interface FilterState {
  searchQuery: string;
  types: OpportunityType[];
  statuses: ApplicationStatus[];
  priorities: Priority[];
  deadlineRange: 'all' | 'week' | 'month' | 'custom';
  customStartDate?: string;
  customEndDate?: string;
  sortBy: 'deadline' | 'priority' | 'dateAdded' | 'organization';
  sortOrder: 'asc' | 'desc';
}
```

---

## 3. Component Architecture

### 3.1 Component Tree

```
App
├── Header
│   ├── Logo
│   └── HalloweenDecoration
├── Dashboard
│   ├── ActionBar
│   │   ├── AddOpportunityButton
│   │   ├── ImportEmailButton
│   │   └── ClearDemoDataButton
│   ├── SearchFilters
│   │   ├── SearchInput
│   │   ├── TypeFilter (multi-select)
│   │   ├── StatusFilter (multi-select)
│   │   ├── PriorityFilter (multi-select)
│   │   ├── DeadlineRangeFilter
│   │   ├── SortSelector
│   │   └── ClearFiltersButton
│   └── OpportunityGrid
│       ├── OpportunityCard (repeated)
│       │   ├── OpportunityHeader
│       │   ├── CountdownTimer
│       │   ├── OpportunityDetails
│       │   ├── ActionBadges
│       │   └── CardActions (edit, delete)
│       └── EmptyState
├── EmailImportModal
│   ├── Textarea (paste email)
│   ├── ParseButton
│   ├── ParsedPreview
│   └── ConfirmImportButton
├── OpportunityFormModal
│   ├── FormFields
│   ├── DateTimePicker
│   ├── TypeSelector
│   ├── StatusSelector
│   ├── PrioritySelector
│   └── SaveButton
└── Footer
    └── KiroAttribution
```

### 3.2 Key Components

#### Dashboard (Container)
- **Responsibility:** Orchestrate data fetching, filtering, and rendering
- **State:** opportunities, filters, loading state
- **Hooks:** useOpportunities, useFilters

#### OpportunityCard (Presentational)
- **Props:** opportunity, onEdit, onDelete
- **Features:** Countdown display, priority badge, status indicator
- **Styling:** Halloween theme, card hover effects

#### EmailImportModal (Smart Component)
- **State:** emailText, parsedData, isProcessing
- **Logic:** Call parseEmailText, preview results, confirm import
- **Validation:** Check for required fields before allowing save

#### OpportunityFormModal (Form Component)
- **State:** formData, validation errors
- **Props:** opportunity (for edit), onSave, onCancel
- **Validation:** Deadline in future, required fields present

#### SearchFilters (Controlled Component)
- **Props:** filters, onFilterChange
- **Features:** Responsive collapse on mobile, clear all button

---

## 4. Business Logic

### 4.1 Email Parsing Algorithm

**Function:** `parseEmailText(text: string): Partial<Opportunity>`

**Steps:**
1. Extract lines from email text
2. Identify subject line (usually first line or line after "Subject:")
3. Extract dates using regex patterns:
   - `MM/DD/YYYY`, `DD-MM-YYYY`
   - `Month DD, YYYY`
   - Relative: "in X days", "next week", "by Friday"
4. Extract organization name:
   - Look for "From:", company signatures
   - Common patterns like "@company.com"
5. Identify opportunity type:
   - Keyword matching: "internship", "job", "hackathon", etc.
6. Extract action items:
   - Lines containing: "apply", "submit", "complete", "register"
   - Bullet points and numbered lists
7. Return partial opportunity object

**Parsing Heuristics:**
- First substantial line is likely the title
- Dates near keywords like "deadline", "due", "by" are prioritized
- Organizations often appear in email headers or signatures
- Action verbs indicate required steps

### 4.2 Priority Calculation

**Function:** `calculatePriority(deadline: Date, currentDate: Date): Priority`

```typescript
function calculatePriority(deadline: Date, currentDate: Date): Priority {
  const daysUntilDeadline = Math.ceil((deadline.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysUntilDeadline <= 3) return Priority.CRITICAL;
  if (daysUntilDeadline <= 7) return Priority.HIGH;
  if (daysUntilDeadline <= 14) return Priority.MEDIUM;
  return Priority.LOW;
}
```

**Rules:**
- Recalculate on each render (deadlines change relative to current time)
- Allow manual override (store `isPriorityManual` flag)
- Visual indicators: Critical (red), High (orange), Medium (yellow), Low (green)

### 4.3 Countdown Timer

**Function:** `formatCountdown(deadline: Date, currentDate: Date): string`

**Output Formats:**
- `< 1 hour`: "X minutes remaining"
- `< 24 hours`: "X hours remaining"
- `< 7 days`: "X days remaining"
- `>= 7 days`: "X weeks, Y days remaining"
- `Past deadline`: "X days overdue"

**Update Strategy:**
- Use `setInterval` to update every minute
- Cleanup interval on component unmount

### 4.4 Demo Data Generator

**Function:** `generateDemoData(): Opportunity[]`

**Generate 15 opportunities with:**
- 3 critical (≤ 3 days)
- 4 high (4-7 days)
- 5 medium (8-14 days)
- 3 low (> 14 days)

**Realistic examples:**
- Google SWE Internship
- Y Combinator Startup School
- MLH Major League Hacking Hackathon
- Jane Street Fellowship
- NASA OSTEM Internship
- Palantir Forward Deployed Engineer
- Figma Product Design Internship
- HackMIT Registration

---

## 5. UI/UX Design

### 5.1 Halloween Theme

**Color Palette:**
- Primary Background: `#0f0a1e` (deep purple-black)
- Secondary Background: `#1a1230` (lighter purple)
- Accent Orange: `#ff6600` (pumpkin orange)
- Accent Light Orange: `#ff8c00` (lighter highlight)
- Text Primary: `#f0e6ff` (off-white purple tint)
- Text Secondary: `#b8a3d9` (muted purple)
- Success Green: `#4ade80` (ghostly green)
- Warning: `#facc15` (haunted yellow)
- Error Red: `#f87171` (blood red)

**Typography:**
- Headings: `'Creepster', 'Fira Sans', sans-serif` (spooky but readable)
- Body: `'Inter', 'system-ui', sans-serif` (clean, professional)
- Monospace: `'Fira Code', monospace` (for code/data)

**Visual Elements:**
- Pumpkin icons for critical deadlines
- Bat silhouettes in header
- Ghost emoji for empty states
- Cobweb decorative borders (subtle)
- Shadow effects with purple glow
- Smooth fade-in animations

### 5.2 Responsive Breakpoints

```css
/* Mobile First */
.container { @apply px-4; }

/* Tablet */
@media (min-width: 640px) {
  .container { @apply px-6; }
  .grid { @apply grid-cols-2; }
}

/* Desktop */
@media (min-width: 1024px) {
  .container { @apply px-8 max-w-7xl mx-auto; }
  .grid { @apply grid-cols-3; }
}

/* Large Desktop */
@media (min-width: 1280px) {
  .grid { @apply grid-cols-4; }
}
```

### 5.3 Accessibility

- **Color Contrast:** Ensure WCAG AA compliance (4.5:1 for normal text)
- **Focus Indicators:** Visible orange outline on keyboard focus
- **ARIA Labels:** 
  - `aria-label` on icon buttons
  - `aria-live="polite"` on countdown timers
  - `role="status"` on filter results count
- **Keyboard Navigation:**
  - Tab through interactive elements
  - Enter to activate buttons
  - Escape to close modals
- **Screen Readers:** Semantic HTML (`<nav>`, `<main>`, `<article>`)

---

## 6. File Structure

```
deadline-guardian-ai/
├── .kiro/
│   ├── specs/
│   │   ├── requirements.md
│   │   ├── design.md
│   │   └── tasks.md
│   └── steering/
│       └── project.md (optional)
├── src/
│   ├── components/
│   │   ├── Dashboard/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── OpportunityGrid.tsx
│   │   │   ├── OpportunityCard.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── EmailImport/
│   │   │   ├── EmailImportModal.tsx
│   │   │   └── ParsedPreview.tsx
│   │   ├── OpportunityForm/
│   │   │   ├── OpportunityFormModal.tsx
│   │   │   └── DateTimePicker.tsx
│   │   ├── SearchFilters/
│   │   │   ├── SearchFilters.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   └── FilterDropdown.tsx
│   │   ├── common/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── CountdownTimer.tsx
│   │   └── halloween/
│   │       └── Decorations.tsx
│   ├── hooks/
│   │   ├── useOpportunities.ts
│   │   ├── useFilters.ts
│   │   ├── useLocalStorage.ts
│   │   └── useCountdown.ts
│   ├── utils/
│   │   ├── emailParser.ts
│   │   ├── dateExtractor.ts
│   │   ├── priorityCalculator.ts
│   │   ├── demoDataGenerator.ts
│   │   ├── localStorage.ts
│   │   └── validators.ts
│   ├── types/
│   │   └── index.ts (all TypeScript interfaces/enums)
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css (Tailwind imports + Halloween custom styles)
├── tests/
│   ├── utils/
│   │   ├── emailParser.test.ts
│   │   ├── dateExtractor.test.ts
│   │   └── priorityCalculator.test.ts
│   └── components/
│       ├── OpportunityCard.test.tsx
│       └── CountdownTimer.test.tsx
├── public/
│   └── halloween-icon.svg
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── tailwind.config.js
├── postcss.config.js
├── README.md
├── LICENSE (MIT)
└── KIRO_USAGE.md (document actual Kiro involvement)
```

---

## 7. Testing Strategy

### 7.1 Unit Tests (Vitest)

**Email Parser:**
- Extract title from various email formats
- Extract dates (absolute and relative)
- Extract organization names
- Extract action items
- Handle malformed input gracefully

**Date Extractor:**
- Parse common date formats
- Handle relative dates ("in 3 days")
- Timezone handling

**Priority Calculator:**
- Correct priority for various deadline distances
- Handle past deadlines
- Handle manual overrides

**localStorage Utilities:**
- Save and retrieve data
- Handle quota exceeded
- Validate data integrity

### 7.2 Component Tests

**OpportunityCard:**
- Renders all fields correctly
- Countdown updates properly
- Priority badge shows correct color
- Edit/delete actions trigger callbacks

**CountdownTimer:**
- Formats time correctly
- Updates every minute
- Shows "overdue" for past deadlines

### 7.3 Manual Testing Checklist

- [ ] Import email with various formats
- [ ] Add opportunity manually
- [ ] Edit existing opportunity
- [ ] Delete opportunity
- [ ] Search functionality
- [ ] All filters work correctly
- [ ] Sorting changes order
- [ ] Responsive on mobile, tablet, desktop
- [ ] localStorage persistence across page refreshes
- [ ] Demo data loads on first visit
- [ ] Clear demo data works
- [ ] Export/import JSON data

---

## 8. Performance Optimization

### 8.1 React Optimization

- **Memoization:** Use `React.memo` for OpportunityCard (prevent unnecessary re-renders)
- **useMemo:** Memoize filtered/sorted opportunity lists
- **useCallback:** Memoize event handlers passed as props
- **Lazy Loading:** Use `React.lazy` for modals (reduce initial bundle)

### 8.2 Bundle Optimization

- **Code Splitting:** Split by route (if routing added in future)
- **Tree Shaking:** Tailwind's purge CSS removes unused styles
- **Compression:** Vite automatically minifies in production

### 8.3 localStorage Performance

- **Debounce Saves:** Wait 500ms after last change before persisting
- **Partial Updates:** Only update changed opportunities (future optimization)
- **Data Validation:** Validate on load to prevent corruption

---

## 9. Error Handling

### 9.1 localStorage Errors

```typescript
try {
  localStorage.setItem(key, value);
} catch (e) {
  if (e.name === 'QuotaExceededError') {
    // Show user-friendly error: "Storage full. Export and clear old data."
    // Offer export before clearing
  }
}
```

### 9.2 Parsing Errors

- If email parsing fails to extract any fields, show preview with empty fields
- Allow user to manually fill in missing information
- Show warning: "Could not automatically parse some fields"

### 9.3 Validation Errors

- Required fields empty → highlight and show inline error
- Deadline in past → show warning but allow save (might be tracking overdue item)
- Invalid date format → show error and prevent save

---

## 10. Future Enhancements (Post-MVP)

1. **Backend Integration:** Replace localStorage with API + database
2. **Gmail API:** Actual email import with OAuth
3. **Notifications:** Browser notifications for approaching deadlines
4. **Calendar Sync:** Export to Google Calendar / Outlook
5. **Collaboration:** Share opportunities with teammates
6. **Templates:** Save and reuse opportunity templates
7. **Statistics Dashboard:** Track application success rate
8. **AI Enhancements:** Better parsing with LLMs, personalized recommendations
9. **Mobile App:** React Native version
10. **Browser Extension:** One-click import from Gmail/LinkedIn

---

## 11. Deployment Strategy (Future)

**NOT for initial MVP** (per requirements).

When ready:
- Build with `npm run build`
- Deploy to Vercel, Netlify, or GitHub Pages
- Configure custom domain
- Set up analytics (privacy-friendly)
- Add error tracking (Sentry)

---

## 12. Kiro Integration Points

This project demonstrates Kiro usage through:

1. **Spec-Driven Development:** `.kiro/specs/` created first
2. **Task Breakdown:** `tasks.md` guides incremental implementation
3. **Steering Files:** Optional project-specific steering for consistency
4. **Automated Testing:** Kiro runs tests and verifies results
5. **Documentation:** Kiro generates README, documents its own usage
6. **Code Review:** Kiro can review changes against specs

**Documentation:** `KIRO_USAGE.md` will log actual Kiro commands and interactions used during development.

---

**End of Design Document**
