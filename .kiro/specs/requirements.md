# Requirements: Deadline Guardian AI

**Competition:** Kiroween 2026 - Costume Contest  
**Status:** MVP Implementation  
**First recorded:** 2026-12-03

## 1. Overview

Deadline Guardian AI is a web-based opportunity and deadline management application that helps students and job seekers track critical deadlines for jobs, internships, hackathons, and other opportunities. The application features intelligent email parsing, automated deadline extraction, and a Halloween-themed interface suitable for the Kiroween competition.

## 2. Functional Requirements

### 2.1 Opportunity Management

**REQ-001: Opportunity Dashboard**
- Display all opportunities in a responsive grid/list layout
- Show countdown timers for approaching deadlines
- Display opportunity type (job, internship, hackathon, competition, scholarship)
- Show application status (not started, in progress, submitted, accepted, rejected)
- Indicate priority level (critical, high, medium, low)

**REQ-002: Opportunity Details**
- Title/name of the opportunity
- Organization/company name
- Deadline date and time
- Opportunity type
- Description or notes
- Required actions (e.g., "Submit resume", "Complete coding challenge")
- Application status
- Priority level
- Source URL (optional)
- Contact information (optional)

**REQ-003: Create and Edit Opportunities**
- Manual entry form with all fields from REQ-002
- Form validation for required fields
- Date/time picker for deadlines
- Save to localStorage
- Edit existing opportunities
- Delete opportunities with confirmation

### 2.2 Email Import and Parsing

**REQ-004: Text Import**
- Paste email text into a textarea
- Support plain text email format
- Handle multiline content
- Clear button to reset the textarea

**REQ-005: Intelligent Parsing**
- Extract opportunity title/subject
- Extract organization name
- Extract deadline dates (various formats: "December 15, 2024", "12/15/2024", "15-Dec-2024", "due by Dec 15")
- Extract opportunity type keywords (job, internship, hackathon, fellowship, scholarship, competition)
- Extract action items (apply, submit, register, complete)
- Handle relative dates ("in 2 weeks", "next Friday")

**REQ-006: Auto-Classification**
- Automatically assign priority based on deadline proximity:
  - Critical: ≤ 3 days
  - High: 4-7 days
  - Medium: 8-14 days
  - Low: > 14 days
- Allow manual priority override

### 2.3 Search and Filtering

**REQ-007: Search**
- Search by title, organization, description
- Real-time filtering as user types
- Case-insensitive search

**REQ-008: Filters**
- Filter by opportunity type (multi-select)
- Filter by application status (multi-select)
- Filter by priority level (multi-select)
- Filter by deadline range (upcoming week, upcoming month, custom range)
- Clear all filters button

**REQ-009: Sorting**
- Sort by deadline (ascending/descending)
- Sort by priority (critical first)
- Sort by date added (newest/oldest)
- Sort by organization name (alphabetical)

### 2.4 Data Persistence

**REQ-010: LocalStorage**
- Store all opportunities in browser localStorage
- Auto-save on every change
- Load data on application start
- Handle localStorage quota exceeded errors
- Export data as JSON
- Import data from JSON

### 2.5 Demo Data

**REQ-011: Synthetic Demo Data**
- Generate 10-15 realistic demo opportunities on first load
- Include variety of opportunity types
- Include deadlines across different time ranges
- Include completed and in-progress items
- Include realistic company and hackathon names
- Clear demo data button

## 3. Non-Functional Requirements

### 3.1 User Interface

**REQ-012: Halloween Theme**
- Dark purple/black color scheme
- Orange accents (#FF6600, #FF8C00)
- Halloween-inspired fonts (creepy but readable)
- Spooky icons and decorations (pumpkins, bats, ghosts)
- Smooth animations and transitions
- Maintain professional usability

**REQ-013: Responsive Design**
- Mobile-first approach
- Breakpoints: mobile (< 640px), tablet (640-1024px), desktop (> 1024px)
- Responsive grid layout
- Touch-friendly interactive elements
- Collapsible filters on mobile

**REQ-014: Accessibility**
- Semantic HTML
- ARIA labels where needed
- Keyboard navigation support
- Sufficient color contrast (despite dark theme)
- Focus indicators
- Screen reader support

### 3.2 Performance

**REQ-015: Performance Targets**
- Initial load: < 2 seconds
- Search/filter response: < 100ms
- Smooth 60fps animations
- Efficient re-renders (React.memo, useMemo)

### 3.3 Code Quality

**REQ-016: Testing**
- Unit tests for parsing logic (Vitest)
- Unit tests for utility functions
- Component tests for key UI elements
- Minimum 70% code coverage
- All tests pass before completion

**REQ-017: Code Standards**
- TypeScript strict mode
- ESLint configuration
- Consistent naming conventions
- Component modularity
- Clear file structure

## 4. Technical Constraints

**CONSTRAINT-001: Technology Stack**
- React 18+
- TypeScript 5+
- Vite for build tooling
- Tailwind CSS for styling
- Vitest for testing
- No backend/database (localStorage only)
- No external AI/ML APIs

**CONSTRAINT-002: Security**
- No real email account access
- No credential storage
- Client-side only processing
- No external data transmission

**CONSTRAINT-003: Competition Rules**
- Must be original work for Kiroween 2026
- Must demonstrate actual Kiro usage
- Must document Kiro's role
- Must not fabricate integration results
- Must not deploy without approval

## 5. User Workflows

### Workflow 1: Import Email and Track Opportunity
1. User receives opportunity email
2. User copies email text
3. User clicks "Import Email" button
4. User pastes text into textarea
5. User clicks "Parse and Add"
6. System extracts details and displays preview
7. User reviews and edits if needed
8. User confirms and saves
9. Opportunity appears in dashboard with countdown

### Workflow 2: Manual Entry
1. User clicks "Add Opportunity" button
2. User fills out form fields
3. User selects date from date picker
4. User saves opportunity
5. Opportunity appears in dashboard

### Workflow 3: Track Progress
1. User views dashboard
2. User clicks on opportunity card
3. User updates application status
4. User adds notes about progress
5. User saves changes
6. Card updates to reflect new status

### Workflow 4: Search and Filter
1. User types in search box
2. Results filter in real-time
3. User selects filter options (type, priority, status)
4. User reviews filtered results
5. User clicks opportunity to view details

## 6. Out of Scope (Future Enhancements)

- Real Gmail API integration
- Email notifications
- Calendar integration
- Multi-user support / cloud sync
- Mobile native apps
- Browser extensions
- AI-powered recommendations
- Interview scheduling
- Document attachment storage

## 7. Success Criteria

- ✅ All core features (REQ-001 through REQ-011) implemented
- ✅ Halloween theme applied and visually appealing
- ✅ Responsive on mobile, tablet, and desktop
- ✅ Email parsing accurately extracts dates and details
- ✅ All automated tests pass
- ✅ Application runs without errors
- ✅ Demo data loads successfully
- ✅ LocalStorage persistence works correctly
- ✅ README and LICENSE included
- ✅ Actual Kiro usage documented

## 8. Acceptance Criteria

Each requirement will be considered complete when:
1. Implementation matches the specification
2. Relevant tests pass
3. Code is committed to version control
4. Feature is manually verified
5. Documentation is updated
