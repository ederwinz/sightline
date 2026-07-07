import {
  computeMatchRead,
  formatMoney,
  formatPlatform,
  getCompetitor,
  getListing,
  getMenuItem,
  inferCompetitorCategory,
} from "@/lib/data";
import type { MatchQueueEntry, MatchStatus } from "@/types";
import { ConfidenceMeter } from "./ConfidenceMeter";
import { DeltaChip } from "./DeltaChip";
import { Price } from "./Price";
import { SignalsBar } from "./SignalsBar";

interface MatchCardProps {
  entry: MatchQueueEntry;
  status: MatchStatus; // "pending" until acted on
  onConfirm: (id: string) => void;
  onReject: (id: string) => void;
  onSkip: (id: string) => void;
}

/** One row in the review queue — pending (full pair) or resolved (collapsed). */
export function MatchCard({
  entry,
  status,
  onConfirm,
  onReject,
  onSkip,
}: MatchCardProps) {
  const our = getMenuItem(entry.our_item_id);
  const listing = getListing(entry.listing_id);
  const comp = listing ? getCompetitor(listing.competitor_id) : undefined;
  if (!our || !listing || !comp) return null;

  const resolved = status !== "pending";
  const theirCategory = inferCompetitorCategory(
    listing.raw_name,
    our.category,
    entry.signals.category_match,
  );
  const read = computeMatchRead(entry, theirCategory);

  if (resolved) {
    const confirmed = status === "confirmed";
    const color = confirmed ? "var(--color-brand)" : "var(--color-negative)";
    return (
      <div
        className="flex items-center gap-3 rounded-card border border-line bg-surface px-6 py-4"
        style={{ opacity: 0.75 }}
      >
        <span
          className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
          style={{ background: color }}
          aria-hidden
        >
          {confirmed ? "✓" : "✕"}
        </span>
        <span className="text-sm font-semibold" style={{ color }}>
          {confirmed ? "Match confirmed" : "Match rejected"}
        </span>
        <span className="truncate text-sm text-muted">
          {our.name} ↔ {listing.raw_name}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-card border border-line bg-surface">
      <div className="grid grid-cols-1 items-stretch gap-5 p-4 sm:grid-cols-[116px_1fr] sm:px-6 lg:grid-cols-[116px_1fr_auto]">
        {/* Confidence */}
        <div className="flex items-center justify-center border-line pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
          <ConfidenceMeter confidence={entry.confidence} tier={entry.tier} />
        </div>

        {/* Pair + signals */}
        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[1fr_auto_1fr]">
            {/* Our item */}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                Our item
              </span>
              <span className="text-base font-semibold leading-tight">
                {our.name}
              </span>
              <div className="flex items-center gap-2 text-[13px] text-muted">
                <span>{our.category}</span>
                <span className="text-line">·</span>
                <Price value={our.prices.in_store} className="font-semibold text-ink" />
              </div>
            </div>

            {/* VS divider */}
            <div className="flex flex-row items-center gap-2 self-stretch sm:flex-col sm:pt-0.5">
              <span className="rounded-pill bg-tint px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-muted">
                VS
              </span>
              <div className="h-px w-full bg-line sm:h-full sm:w-px sm:flex-1" />
            </div>

            {/* Competitor listing */}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                {comp.name} · {formatPlatform(listing.platform)}
              </span>
              <span className="text-base font-semibold leading-tight">
                {listing.raw_name}
              </span>
              <div className="flex items-center gap-2 text-[13px]">
                <span className="tnum font-semibold text-ink">
                  {formatMoney(listing.price)}
                </span>
                <DeltaChip pct={entry.signals.price_delta_pct} />
              </div>
            </div>
          </div>

          <SignalsBar
            nameSimilarity={entry.signals.name_similarity}
            priceDeltaPct={entry.signals.price_delta_pct}
            read={read}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col justify-center gap-2 sm:col-span-2 lg:col-span-1 lg:w-[148px]">
          <button
            type="button"
            onClick={() => onConfirm(entry.id)}
            className="h-9 rounded-control bg-brand text-[13px] font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Confirm match
          </button>
          <button
            type="button"
            onClick={() => onReject(entry.id)}
            className="h-9 rounded-control border-[1.5px] text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ borderColor: "var(--color-negative)", color: "var(--color-negative)" }}
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => onSkip(entry.id)}
            className="h-8 rounded-control text-[13px] font-medium text-muted transition-colors hover:bg-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
