import type { ConfidenceTier } from "@/types";

interface ConfidenceMeterProps {
  /** 0–1 model confidence. */
  confidence: number;
  tier: ConfidenceTier;
}

// Confidence tiers are fixed across every card, no exceptions:
// EXACT = brand green, FUZZY = warn amber, LOW = negative red.
const TIER_STYLE: Record<ConfidenceTier, { ring: string; color: string; bg: string }> = {
  EXACT: { ring: "#177245", color: "#177245", bg: "#e3efe8" },
  FUZZY: { ring: "#b7791f", color: "#b7791f", bg: "#f7eedd" },
  LOW: { ring: "#c0392b", color: "#c0392b", bg: "#f8e9e6" },
};

// "EXACT" reads as a data-internal label; surface it as HIGH to reviewers.
const TIER_LABEL: Record<ConfidenceTier, string> = {
  EXACT: "HIGH",
  FUZZY: "FUZZY",
  LOW: "LOW",
};

/**
 * Shared confidence display — the app's one signature element. A thin,
 * precise ring around a large mono-set readout (deliberately instrument-like,
 * not a decorative stat card) plus a tier pill below. Identical on every card.
 */
export function ConfidenceMeter({ confidence, tier }: ConfidenceMeterProps) {
  const pct = Math.round(confidence * 100);
  const style = TIER_STYLE[tier];
  const deg = confidence * 360;

  return (
    <div className="flex flex-col items-center justify-center gap-2 text-center">
      <div
        className="relative flex h-[84px] w-[84px] items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(${style.ring} ${deg}deg, var(--color-line) ${deg}deg 360deg)`,
        }}
        role="img"
        aria-label={`Match confidence ${pct} percent, ${TIER_LABEL[tier]}`}
      >
        <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-surface">
          <span className="flex items-baseline gap-0.5 font-mono tracking-tight">
            <span className="tnum text-[28px] font-semibold leading-none">
              {pct}
            </span>
            <span className="text-[12px] font-medium leading-none text-muted">
              %
            </span>
          </span>
        </div>
      </div>
      <span
        className="rounded-pill px-2.5 py-[3px] text-[11px] font-bold tracking-[0.08em]"
        style={{ background: style.bg, color: style.color }}
      >
        {TIER_LABEL[tier]}
      </span>
    </div>
  );
}
