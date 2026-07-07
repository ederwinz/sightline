import { formatDelta } from "@/lib/data";

interface DeltaChipProps {
  /** Signed percentage delta (competitor vs. our price). */
  pct: number;
  className?: string;
}

/**
 * Rounded data chip for a price delta. Positive = brand green (competitor
 * charges more), negative = red (they undercut us).
 */
export function DeltaChip({ pct, className = "" }: DeltaChipProps) {
  const color = pct >= 0 ? "var(--color-brand)" : "var(--color-negative)";
  return (
    <span
      className={`tnum rounded-pill bg-tint px-2 py-0.5 text-xs font-semibold ${className}`}
      style={{ color }}
    >
      {formatDelta(pct)}
    </span>
  );
}
