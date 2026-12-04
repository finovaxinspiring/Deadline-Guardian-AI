# Design System — Steering

## Color Tokens (tailwind.config.js)
- Background: `haunt-bg` (#0f0a1e), `haunt-card` (#1a1230), `haunt-cardHover` (#211645)
- Borders: `haunt-border` (#2d1f52), `haunt-borderLight` (#3d2d6a)
- Accent: `spook-orange` (#ff6600), `spook-orangeLight` (#ff8c00)
- Text: `ghost-white` (#f0e6ff), `ghost-muted` (#b8a3d9), `ghost-dim` (#7a6a99)
- Priority: `blood` (critical), `pumpkin` (high), `moonbeam` (medium), `cauldron` (low)
- Purple: `spook-purpleGlow` (#a855f7)

## Typography
- Headings/logo: `font-spooky` (Creepster)
- Body: `font-body` (Inter)
- Code/data: `font-mono` (Fira Code)

## Priority Colors
| Priority | Text | Background | Border | Glow |
|----------|------|------------|--------|------|
| Critical | text-blood | bg-red-950 | border-blood | shadow-glow-red |
| High | text-pumpkin | bg-orange-950 | border-pumpkin | shadow-glow-orange |
| Medium | text-moonbeam | bg-yellow-950 | border-moonbeam | shadow-glow-yellow |
| Low | text-cauldron | bg-green-950 | border-cauldron | shadow-glow-green |

## Spacing & Layout
- Max content width: `max-w-7xl mx-auto`
- Page padding: `px-4` (mobile), `px-6` (sm), `px-8` (lg)
- Card grid: 1 col (mobile) → 2 (sm) → 3 (lg) → 4 (xl)
- Section gap: `space-y-6`

## Interactive States
- Focus: `focus:ring-2 focus:ring-spook-orange focus:ring-offset-2 focus:ring-offset-haunt-bg`
- Hover cards: `-translate-y-0.5 shadow-card-hover`
- Disabled: `opacity-50 cursor-not-allowed`
- Transitions: `transition-all duration-200`

## Accessibility
- All icon buttons: `aria-label`
- Countdown timers: `aria-live="polite"`
- Filter count: `role="status" aria-live="polite"`
- Modals: `role="dialog" aria-modal="true"`
- Keyboard: Escape closes modals, Tab navigates, Enter activates
