# Handoff: Match Review Queue — Signals Bar Redesign

## Overview
Review UI for confirming/rejecting machine-suggested competitor product matches (Sightline pricing-intelligence concept). This handoff focuses on the **signals bar redesign** inside each match card, plus the surrounding queue UI it lives in.

## About the Design Files
The bundled HTML (`Match Review Queue.dc.html`) is a **design reference prototype**, not production code to copy verbatim. Recreate it in the target codebase's existing framework/component library and patterns. If no framework exists yet, pick the most suitable one for this app.

## Fidelity
**High-fidelity.** Colors, spacing, typography, and copy are final — recreate pixel-for-pixel using the codebase's existing component/styling system.

## What changed (please preserve this reasoning)
The card's signals row originally showed a raw "category match / mismatch" verdict per field, which was **misleading** — a category difference between our taxonomy and a competitor's listing isn't inherently a bad match (e.g. "Bowls" vs "Appetizers" is just a taxonomy quirk, not a wrong match).

Replaced it with a **single computed "read" chip** that synthesizes all three signals (name similarity, price delta, category) into one human-guidance label instead of a right/wrong verdict:
- **"Signals align"** (green) — name, price, and category all check out
- **"Category differs"** (gray, neutral — informational, not negative) — shows what category the competitor listed it under
- **"Price is an outlier"** (amber) — price delta exceeds ~±15%, regardless of category
- **"Low name match"** (amber) — name similarity below ~0.5, prompting manual review

Precedence order: name match check → price outlier check → category check → default "aligns". This chip sits in the same signals bar as "Name similarity" and "Price", spaced with `justify-content: space-between` across the full card width (fixing the original dead whitespace). Each chip is `label` (colored, bold) + a short lowercase description (gray, truncates with ellipsis if it overflows) — kept intentionally terse (~3-4 words) so it doesn't wrap or overflow the chip.

Also: the confidence-ring column header was renamed from "Match confidence" to "Confidence" and left-aligned to match the ring column below it (was center-aligned).

## Design freedom
The above is the required behavior/intent to preserve. Beyond that, you have latitude to:
- Adjust exact copy/wording of the read descriptions to fit your codebase's voice
- Tune the ±15% price-outlier threshold and 0.5 name-similarity threshold if your real data suggests different cutoffs
- Restyle the chip visually (pill vs. plain text, icon vs. dot) as long as the 4-state meaning and color coding (green/amber/amber/gray) is preserved
- Improve responsive behavior if the queue needs to work below the current ~1040px fixed max-width

## Signals bar — layout & tokens
- Container: flex row, `justify-content: space-between`, `gap: 16px`, background `#EDF5F0`, `border-radius: 8px`, `padding: 6px 14px`
- 3 sections: Name similarity | Price | Read chip, separated by `1px` dividers (`#D9E4DD`, full height via `align-self: stretch`)
- Read chip: `6px` colored dot + bold label (13px/600) + gray detail text (12px, `#5C6B62`, ellipsis-truncated)
- Colors: green `#177245` (align), amber `#B7791F` (outlier/low-name), gray `#5C6B62` (category differs)

## Design Tokens (whole UI)
- Font: Inter (400/500/600/700)
- Background: `#FFFFFF`; text: `#16211B`; muted text: `#5C6B62`
- Success/confirm green: `#177245` (light bg `#E3EFE8` / `#EDF5F0`)
- Warning amber: `#B7791F` (light bg `#F7EEDD`)
- Reject red: `#C0392B` (light bg `#F8E9E6`)
- Border: `#E2EAE5`; divider: `#D9E4DD`
- Card border-radius: 12px; chip/pill radius: 999px; button radius: 8px

## Files
- `Match Review Queue.dc.html` — full prototype (queue header, sort bar, match cards with confidence ring + signals bar + actions, resolved-state rows, empty state)
- `mock.json` — sample data (menu items, scraped listings, competitors, match queue with confidence/tier/signals) shaping the card content
