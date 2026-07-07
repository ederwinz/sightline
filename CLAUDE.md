# CLAUDE.md — Sightline (pricing intelligence concept demo)

Read PROJECT_BRIEF.md before doing anything. This file is the contract for all code in this repo.

## What this is
A two-screen portfolio demo: (A) a competitor match review queue, (B) a price recommendation dashboard. Fictional chain "Verde Bowl." All data comes from `data/mock.json`. This is a design showcase — visual quality and interaction states matter more than feature count.

## Hard constraints
- **No backend, no database, no API routes.** All data is imported from `data/mock.json` and held in client state. Approve/confirm/reject actions mutate local state only (optimistic UI); nothing persists across reload, and that's fine.
- **Every number rendered on screen must trace back to `mock.json`.** Never hardcode a price, count, or percentage in a component. If a derived value is needed (e.g., total pending margin impact), compute it from the data.
- **Do not add screens, routes, or features beyond the two in the brief** without being explicitly asked. No login, no settings, no user profiles.
- **No real brand names or logos anywhere.** The disclaimer from PROJECT_BRIEF.md §4 Phase 3 must appear in the footer.

## Stack
- Next.js (App Router) + TypeScript, strict mode
- Tailwind CSS. shadcn/ui allowed for primitives (button, badge, dialog) — restyle with our tokens, never ship default shadcn gray
- No other component libraries. No chart library unless a chart is explicitly requested — the price-context visualization should be custom (it's the signature element)
- Type check with `./node_modules/.bin/tsc --noEmit` before declaring anything done

## File structure
```
app/
  page.tsx              → redirects or tabs to the two screens
  review/page.tsx       → Screen A: Match Review Queue
  recommendations/page.tsx → Screen B: Recommendations Dashboard
components/             → shared UI (badges, cards, price displays)
lib/data.ts             → typed loaders/selectors over data/mock.json
types/index.ts          → types mirroring mock.json shapes exactly
data/mock.json          → the only source of truth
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