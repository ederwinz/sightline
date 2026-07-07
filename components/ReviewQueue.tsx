"use client";

import { useMemo, useState } from "react";
import { formatShortDate, matchQueue, meta } from "@/lib/data";
import type { MatchStatus } from "@/types";
import { MatchCard } from "./MatchCard";

type StatusMap = Record<string, MatchStatus>;

export function ReviewQueue() {
  // Local, optimistic state only — nothing persists across reload (by design).
  const [statuses, setStatuses] = useState<StatusMap>({});
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});
  const [sortLowFirst, setSortLowFirst] = useState(true);

  const statusOf = (id: string): MatchStatus => statuses[id] ?? "pending";

  const act = (id: string, status: MatchStatus) =>
    setStatuses((s) => ({ ...s, [id]: status }));

  const skip = (id: string) => setSkipped((s) => ({ ...s, [id]: true }));

  const counts = useMemo(() => {
    let confirmed = 0;
    let rejected = 0;
    for (const m of matchQueue) {
      const st = statuses[m.id];
      if (st === "confirmed") confirmed += 1;
      else if (st === "rejected") rejected += 1;
    }
    return {
      confirmed,
      rejected,
      pending: matchQueue.length - confirmed - rejected,
      reviewed: confirmed + rejected,
      total: matchQueue.length,
    };
  }, [statuses]);

  // Sort by confidence; skipped items sink to the bottom of the pending group.
  const ordered = useMemo(() => {
    return [...matchQueue].sort((a, b) => {
      const sa = skipped[a.id] ? 1 : 0;
      const sb = skipped[b.id] ? 1 : 0;
      if (sa !== sb) return sa - sb;
      return sortLowFirst
        ? a.confidence - b.confidence
        : b.confidence - a.confidence;
    });
  }, [skipped, sortLowFirst]);

  const queueEmpty = counts.pending === 0;

  return (
    <>
      {/* Header */}
      <header className="mb-2 flex flex-col items-start justify-between gap-6 sm:flex-row">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-brand" aria-hidden />
            <span className="text-[13px] font-semibold tracking-[0.04em] text-brand">
              SIGHTLINE
            </span>
            <span className="text-[13px] text-muted">· Verde Bowl</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.02em]">Match review</h1>
          <p className="text-sm text-muted">
            Confirm or reject machine-suggested competitor matches. Last scrape{" "}
            {formatShortDate(meta.as_of)}.
          </p>
        </div>

        <div
          className="flex items-center gap-2.5 pt-1.5"
          aria-live="polite"
          aria-label={`${counts.pending} pending, ${counts.confirmed} confirmed, ${counts.rejected} rejected`}
        >
          <div className="flex items-center gap-1.5 rounded-pill bg-tint px-4 py-2">
            <span className="tnum text-lg font-bold leading-none">
              {counts.pending}
            </span>
            <span className="text-[13px] leading-none text-muted">Pending</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-pill border border-line px-4 py-2">
            <span className="tnum text-lg font-bold leading-none text-brand">
              {counts.confirmed}
            </span>
            <span className="text-[13px] leading-none text-muted">Confirmed</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-pill border border-line px-4 py-2">
            <span
              className="tnum text-lg font-bold leading-none"
              style={{ color: "var(--color-negative)" }}
            >
              {counts.rejected}
            </span>
            <span className="text-[13px] leading-none text-muted">Rejected</span>
          </div>
        </div>
      </header>

      {/* Sort bar */}
      <div className="mb-5 flex flex-col items-start justify-between gap-3 border-b border-line pb-5 pt-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">
            Sorted by
          </span>
          <button
            type="button"
            onClick={() => setSortLowFirst((v) => !v)}
            className="flex items-center gap-1.5 rounded-pill bg-tint px-3.5 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:bg-tint-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Confidence · {sortLowFirst ? "lowest first" : "highest first"}
            <span aria-hidden className="text-[11px] text-muted">
              ⇅
            </span>
          </button>
          <span className="text-[13px] text-muted">
            Low-confidence matches need your judgment most.
          </span>
        </div>
        <span className="tnum text-[13px] text-muted">
          {counts.reviewed} of {counts.total} reviewed
        </span>
      </div>

      {/* Column header (desktop only) */}
      <div className="hidden grid-cols-[116px_1fr_auto] items-end gap-5 px-6 pb-2 lg:grid">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          Confidence
        </span>
        <div className="grid grid-cols-[1fr_auto_1fr] gap-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            Our item
          </span>
          <span />
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            Competitor listing
          </span>
        </div>
        <span className="w-[148px] text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          Actions
        </span>
      </div>

      {/* Queue */}
      <div className="flex flex-col gap-3.5">
        {ordered.map((entry) => (
          <MatchCard
            key={entry.id}
            entry={entry}
            status={statusOf(entry.id)}
            onConfirm={(id) => act(id, "confirmed")}
            onReject={(id) => act(id, "rejected")}
            onSkip={skip}
          />
        ))}

        {queueEmpty && (
          <div className="flex flex-col items-center gap-2.5 rounded-card border border-dashed border-line px-6 py-16 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-tint text-lg font-bold text-brand">
              ✓
            </div>
            <span className="text-[17px] font-semibold">Queue clear</span>
            <span className="text-sm text-muted">Next scrape lands tonight.</span>
          </div>
        )}
      </div>
    </>
  );
}
