# Sightline

A pricing-intelligence tool concept, built as a portfolio piece for Forkast's Frontend & Product Design Internship application.

**🔗 Live demo:** [sightline-azure.vercel.app](https://sightline-azure.vercel.app)
**💻 Source:** this repo

> Not affiliated with or endorsed by Forkast or any company. All data is fictional.

![Screenshot of the Match Review Queue](docs/screenshot.png)

## What it is

Restaurant chains selling on delivery apps need to know how their prices stack up against nearby competitors. But matching a messy scraped listing like *"Chicken Quesadilla Grande — Taqueria del Rio"* to the right item on your own menu isn't trivial — names don't match exactly, categories differ across platforms, and a price only means something with context.

Sightline is the internal review tool an analyst at a fictional 10-location chain, **Verde Bowl** (Philadelphia, PA), would use to confirm or reject those machine-suggested matches quickly and correctly.

## What it demonstrates

- **A real review workflow, not just a form** — 18 match candidates, sorted low-confidence-first (deliberately, since that's where a human's judgment matters most), each confirmable/rejectable/skippable with live state.
- **Data over decoration** — every number on screen traces back to a single mock dataset; nothing is hardcoded.
- **Judgment-first UI** — instead of a raw right/wrong verdict, each card synthesizes three signals (name similarity, price delta, category match) into one plain-English read: *"Signals align," "Price is an outlier,"* etc.
- **A considered visual system, not a template** — one brand color, one typeface used almost everywhere, and exactly one intentionally bold element (see below) — restraint as a design choice, not an accident.
- **Production discipline** — strict TypeScript, keyboard focus states, responsive down to 380px, deployed and reachable by anyone with the link.

## Design decisions

- **Palette:** a single deep green (`#177245`) as the only brand color, on a barely-warm off-white (`#FAFAF7`) — quiet and credible, not another gray SaaS dashboard.
- **Typography:** one typeface (Inter) for every label, price, and heading. The one exception is deliberate: the confidence score uses **IBM Plex Mono**, set large inside a thin precise ring, so it reads like an instrument reading rather than a stat card. That's the single "signature" moment — everything else stays disciplined around it.
- **Signals, not verdicts:** the "read" chip (aligns / category differs / price outlier / low name match) exists because a raw category mismatch was misleading users — see `design_handoff_match_review_signals/README.md` for the full reasoning.

Full rationale and constraints live in [`CLAUDE.md`](CLAUDE.md); the original brief is in [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md).

## Stack

Next.js 16 (App Router) · TypeScript (strict) · React 19 · Tailwind CSS v4

No backend — everything renders client-side from `data/mock.json`. Confirm/reject/skip actions are optimistic, local-only state (nothing persists across reload, by design).

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/review`.

```bash
npm run build                        # production build
npm run lint                         # eslint
./node_modules/.bin/tsc --noEmit     # type check
```

## Scope note

This repo covers **Screen A** (Match Review Queue) end to end. A second screen — a price-recommendation dashboard — is scoped in `PROJECT_BRIEF.md` but intentionally not built, per that brief's own guardrail: *"if it sprawls, cut Screen B, ship Screen A polished."*

## Disclaimer

*Concept demo inspired by the restaurant pricing-intelligence space. Not affiliated with or endorsed by any company. All data is fictional.*
