# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Read PROJECT_BRIEF.md before doing anything. This file is the contract for all code in this repo.

## What this is
A two-screen portfolio demo: (A) a competitor match review queue, (B) a price recommendation dashboard. Fictional chain "Verde Bowl." All data comes from `data/mock.json`. This is a design showcase — visual quality and interaction states matter more than feature count. Built as a portfolio piece for a Forkast Frontend & Product Design Internship application; not affiliated with Forkast.

**Current state:** Screen A (Match Review Queue, `app/review/page.tsx`) is built. Screen B (Recommendations Dashboard) is not — see Guardrails in PROJECT_BRIEF.md §5 ("if it sprawls: cut Screen B, ship Screen A polished").

## Commands
```bash
npm run dev                          # dev server (Turbopack) at localhost:3000
npm run build                        # production build — run before any deploy
npm run start                        # serve the production build locally
npm run lint                         # eslint
./node_modules/.bin/tsc --noEmit     # type check — run before declaring anything done
```
There is no test suite in this repo.

## Hard constraints
- **No backend, no database, no API routes.** All data is imported from `data/mock.json` and held in client state. Approve/confirm/reject actions mutate local state only (optimistic UI); nothing persists across reload, and that's fine.
- **Every number rendered on screen must trace back to `mock.json`.** Never hardcode a price, count, or percentage in a component. If a derived value is needed (e.g., total pending margin impact), compute it from the data.
- **Do not add screens, routes, or features beyond the two in the brief** without being explicitly asked. No login, no settings, no user profiles.
- **No real brand names or logos anywhere.** The disclaimer from PROJECT_BRIEF.md §4 Phase 3 must appear in the footer.

## Stack
- Next.js 16 (App Router) + TypeScript, strict mode; React 19
- Tailwind CSS v4 — CSS-first config via `@theme inline` in `app/globals.css` (no `tailwind.config.*` file). shadcn/ui allowed for primitives (button, badge, dialog) — restyle with our tokens, never ship default shadcn gray. Not currently installed; the app is hand-built Tailwind + inline styles for dynamic per-tier colors.
- No other component libraries. No chart library unless a chart is explicitly requested — the price-context visualization should be custom (it's the signature element)

## Architecture

**Data flow is one-directional and typed end to end:** `data/mock.json` → `types/index.ts` (interfaces mirroring the JSON shape exactly) → `lib/data.ts` (the only module allowed to import mock.json directly) → components. Components never import `@/data/mock.json` themselves — they call typed accessors (`getMenuItem`, `getListing`, `getCompetitor`) and formatters (`formatMoney`, `formatDelta`, `formatShortDate`) from `lib/data.ts`.

`lib/data.ts` also owns derived business logic that would otherwise leak into components — most notably `computeMatchRead()`, which synthesizes three raw signals (name similarity, price delta, category match) into a single human-guidance "read" (`align` / `category` / `price` / `name`) per the precedence rules in `design_handoff_match_review_signals/README.md`. If similar derived-view logic is needed for Screen B, follow this same pattern rather than computing it inline in a component.

**Screen A composition** (`app/review/page.tsx` → `ReviewQueue` → `MatchCard` → `ConfidenceMeter` / `SignalsBar` / `DeltaChip` / `Price`): `ReviewQueue` owns all local state (per-entry status, skip list, sort direction) and passes callbacks down; `MatchCard` is presentational and renders either the full pending layout or a collapsed resolved row depending on status. Confidence and price rendering are centralized in `ConfidenceMeter` and `Price` specifically so every card is visually identical — don't reimplement either inline.

File structure:
```
app/
  page.tsx              → redirects to /review
  review/page.tsx       → Screen A: Match Review Queue
  (recommendations/page.tsx → Screen B, not yet built)
components/             → MatchCard, ConfidenceMeter, SignalsBar, DeltaChip, Price, ReviewQueue, Footer
lib/data.ts             → typed loaders/selectors/derived-view logic over data/mock.json — the only file that imports it directly
types/index.ts          → types mirroring mock.json shapes exactly
data/mock.json          → the only source of truth
design_handoff_match_review_signals/ → design-to-dev handoff spec + HTML prototype for the signals-bar "read" chip (already implemented; kept for reference/reasoning)
```

## Design tokens
Aesthetic direction: **Forkast-adjacent** — light, green-on-warm-white, data-chip-heavy, calm, with one deliberate instrument-like signature element (the confidence meter). Refined during the Screen A redesign pass; these values are now canonical. Never invert to dark mode, never introduce a second brand color.

- Colors:
  - `surface` #FAFAF7 — page and card background. A barely-warm off-white (not stark #FFFFFF, not a cream/beige) — reads as considered paper rather than default software white.
  - `tint` #EDF5F0 — soft mint panel for grouped/secondary content (justification blocks, queue filters)
  - `brand` #177245 — deep green; primary actions, confirmed/approved states, positive deltas. The ONLY brand color. (Deliberately not their exact green — same family, different value.)
  - `ink` #16211B — primary text, near-black with a green undertone
  - `muted` #5C6B62 — secondary text, labels, timestamps
  - `negative` #C0392B — rejections, negative deltas, high risk
  - `warn` #B7791F — medium risk, ambiguous-confidence accents (use sparingly)
  - `line` #E2EAE5 — hairline borders and dividers
- Type: Inter for everything — body, labels, prices, headings. Hierarchy comes from weight and size, not typeface changes. Tabular numerals (`font-variant-numeric: tabular-nums`) on ALL prices, percentages, and counts — data columns must align. One exception: **IBM Plex Mono** (`font-mono`, via `--font-plex-mono`) is used exclusively for the confidence-score digit inside the confidence meter — the app's single signature element, deliberately set apart to read like an instrument readout rather than a UI stat. Do not use it anywhere else; introducing a second full display typeface was considered and rejected in favor of this one focused move (see design_handoff notes).
- Radius: 12px cards, 999px pills/badges/chips
- Spacing: 4px base scale; whitespace is generous — when in doubt, add space rather than a divider
- Signature motifs (from the brand family, reinterpreted): small rounded data chips showing value + delta (e.g., "$13.50 → $15.95 · +18%"), pill status badges, mint-tinted justification panels
- Status colors: pending = neutral ink on tint; confirmed/approved = brand green; rejected/dismissed = negative red; hold = muted gray. Confidence tiers: EXACT = brand green, FUZZY = warn amber, LOW = negative red — same treatment on every card, no exceptions.

## Conventions
- Components take typed props from `types/index.ts`; no `any`
- Prices always render through one shared `<Price>` component (consistent formatting, handles the current→proposed arrow)
- Confidence renders through one shared component so the meter/badge is identical on every card
- Action labels are verbs that say exactly what happens: "Confirm match", "Reject", "Approve", "Dismiss" — and keep the same name through the whole flow (a confirmed toast says "Match confirmed")
- Every interactive element: visible keyboard focus, hover state, disabled state
- Empty states are designed, not blank: the review queue's empty state is specified in the brief
- Mobile-responsive down to 380px; the review queue stacks the pair vertically on small screens

## Definition of done (per screen)
1. Renders entirely from mock.json
2. All interaction states work: pending → confirmed/rejected (Screen A), pending → approved/dismissed (Screen B), with the queue counter / summary strip updating live
3. Empty state reachable and designed
4. Passes type check
5. Looks correct at 380px and 1280px
6. Matches the Claude Design mockups — when code and mockup disagree, the mockup wins; flag the difference instead of silently improvising

## Data notes Claude should know
- `mock.json > match_queue` entries with a `note` field are deliberate design test-cases (traps, cross-language matches, ambiguous pairs). Never render the `note` text in the UI — it's authoring commentary, not product copy.
- `rec-003` (guacamole channel fix) is the flagship story: DoorDash price is below in-store. The dashboard should make this kind of anomaly impossible to miss.
- `rec-007` is a "hold" recommendation — the UI needs a visual treatment for "the engine recommends doing nothing," which won't look like the others.
@AGENTS.md
