import { formatDelta } from "@/lib/data";
import type { MatchReadResult } from "@/lib/data";

interface SignalsBarProps {
  nameSimilarity: number;
  priceDeltaPct: number;
  read: MatchReadResult;
}

// The synthesized "read" chip color — a human-guidance label, not a verdict.
// align = green, category = neutral gray (informational), price/name = amber.
const READ_COLOR: Record<MatchReadResult["kind"], string> = {
  align: "var(--color-brand)",
  category: "var(--color-muted)",
  price: "var(--color-warn)",
  name: "var(--color-warn)",
};

function Divider() {
  return <span aria-hidden className="w-px shrink-0 self-stretch bg-divider" />;
}

/**
 * Three-section signals bar inside each match card: name similarity, price
 * delta, and a single computed "read" chip that synthesizes all three signals
 * into one guidance label. Spread full-width with dividers between sections.
 */
export function SignalsBar({ nameSimilarity, priceDeltaPct, read }: SignalsBarProps) {
  const deltaColor =
    priceDeltaPct >= 0 ? "var(--color-brand)" : "var(--color-negative)";

  return (
    <div className="flex items-center justify-between gap-4 rounded-control bg-tint px-3.5 py-1.5">
      <div className="flex shrink-0 items-baseline gap-1.5">
        <span className="text-xs text-muted">Name similarity</span>
        <span className="tnum text-[13px] font-semibold">
          {nameSimilarity.toFixed(2)}
        </span>
      </div>

      <Divider />

      <div className="flex shrink-0 items-baseline gap-1.5">
        <span className="text-xs text-muted">Price</span>
        <span
          className="tnum text-[13px] font-semibold"
          style={{ color: deltaColor }}
        >
          {formatDelta(priceDeltaPct)}
        </span>
      </div>

      <Divider />

      <div className="flex min-w-0 items-baseline gap-1.5">
        <span
          aria-hidden
          className="h-1.5 w-1.5 shrink-0 self-center rounded-full"
          style={{ background: READ_COLOR[read.kind] }}
        />
        <span
          className="shrink-0 text-[13px] font-semibold"
          style={{ color: READ_COLOR[read.kind] }}
        >
          {read.label}
        </span>
        <span className="truncate text-xs text-muted">{read.detail}</span>
      </div>
    </div>
  );
}
