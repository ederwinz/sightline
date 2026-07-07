// Typed loaders/selectors over data/mock.json — the only source of truth.
// Components import from here, never from mock.json directly.

import mock from "@/data/mock.json";
import type {
  ChainLocation,
  Competitor,
  MatchQueueEntry,
  MenuItem,
  MockData,
  Platform,
  Recommendation,
  ScrapedListing,
} from "@/types";

const data = mock as MockData;

export const meta = data.meta;
export const chain = data.chain;
export const menuItems = data.menu_items;
export const competitors = data.competitors;
export const scrapedListings = data.scraped_listings;
export const matchQueue = data.match_queue;
export const recommendations = data.recommendations;

// --- Lookup maps -----------------------------------------------------------

const menuItemById = new Map(menuItems.map((m) => [m.id, m]));
const competitorById = new Map(competitors.map((c) => [c.id, c]));
const listingById = new Map(scrapedListings.map((l) => [l.id, l]));
const locationById = new Map(chain.locations.map((l) => [l.id, l]));

export function getMenuItem(id: string): MenuItem | undefined {
  return menuItemById.get(id);
}

export function getCompetitor(id: string): Competitor | undefined {
  return competitorById.get(id);
}

export function getListing(id: string): ScrapedListing | undefined {
  return listingById.get(id);
}

export function getLocation(id: string): ChainLocation | undefined {
  return locationById.get(id);
}

// --- Formatting ------------------------------------------------------------

export function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

const PLATFORM_LABELS: Record<Platform, string> = {
  doordash: "DoorDash",
  uber_eats: "Uber Eats",
};

export function formatPlatform(platform: string): string {
  return PLATFORM_LABELS[platform as Platform] ?? platform;
}

/** Signed percentage, e.g. +3.8% / −12.0% (typographic minus for negatives). */
export function formatDelta(pct: number): string {
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
  return `${sign}${Math.abs(pct).toFixed(1)}%`;
}

/** "Jul 6" style short date from an ISO (yyyy-mm-dd) string. */
export function formatShortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// --- Match-queue derived view ----------------------------------------------

export type MatchRead = "align" | "category" | "price" | "name";

export interface MatchReadResult {
  kind: MatchRead;
  label: string;
  detail: string;
}

// Thresholds are tunable per the design handoff (±15% price, 0.5 name sim).
const PRICE_OUTLIER_PCT = 15;
const LOW_NAME_SIM = 0.5;

/**
 * Infer the category a competitor listing would fall under when it differs
 * from ours. Purely for the "listed as …" read detail; taxonomy quirk, not a
 * verdict. Mirrors the design-prototype heuristic.
 */
export function inferCompetitorCategory(
  rawName: string,
  ourCategory: string,
  categoryMatch: boolean,
): string {
  if (categoryMatch) return ourCategory;
  const n = rawName.toLowerCase();
  if (n.includes("quesadilla")) return "Appetizers";
  if (n.includes("burrito")) return "Burritos";
  if (n.includes("bowl") || n.includes("plate")) return "Bowls";
  if (n.includes("taco")) return "Tacos";
  if (n.includes("sopa") || n.includes("soup")) return "Sides & Soups";
  if (n.includes("chips") || n.includes("queso") || n.includes("guac"))
    return "Sides & Soups";
  if (n.includes("agua") || n.includes("horchata") || n.includes("fresca"))
    return "Drinks";
  return "Other";
}

/**
 * Synthesize name / price / category signals into a single human-guidance
 * "read", NOT a right/wrong verdict. Precedence per handoff:
 * name match → price outlier → category → default align.
 */
export function computeMatchRead(
  entry: MatchQueueEntry,
  competitorCategory: string,
): MatchReadResult {
  const { name_similarity, price_delta_pct, category_match } = entry.signals;

  if (name_similarity < LOW_NAME_SIM) {
    return { kind: "name", label: "Low name match", detail: "needs a manual read" };
  }
  if (Math.abs(price_delta_pct) > PRICE_OUTLIER_PCT) {
    return { kind: "price", label: "Price is an outlier", detail: "wider gap than usual" };
  }
  if (!category_match) {
    return {
      kind: "category",
      label: "Category differs",
      detail: `listed as ${competitorCategory}`,
    };
  }
  return {
    kind: "align",
    label: "Signals align",
    detail: "name, price, category all line up",
  };
}
