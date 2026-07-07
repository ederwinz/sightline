// Types mirroring the shapes in data/mock.json exactly.
// mock.json is the single source of truth; keep these in sync with it.

export type Platform = "doordash" | "uber_eats";
export type Channel = "in_store" | "doordash" | "uber_eats";
export type ConfidenceTier = "EXACT" | "FUZZY" | "LOW";
export type Elasticity = "low" | "medium" | "high";
export type RiskLevel = "low" | "medium" | "high";

export type MatchStatus = "pending" | "confirmed" | "rejected";
export type RecommendationStatus = "pending" | "approved" | "dismissed";

export interface Meta {
  demo: string;
  disclaimer: string;
  currency: string;
  as_of: string;
}

export interface ChainLocation {
  id: string;
  name: string;
  delivery_mix_pct: number;
}

export interface Chain {
  name: string;
  concept: string;
  market: string;
  locations: ChainLocation[];
}

export interface MenuItemPrices {
  in_store: number;
  doordash: number;
  uber_eats: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  food_cost: number;
  prices: MenuItemPrices;
  units_90d: number;
  trend_90d_pct: number;
  elasticity: Elasticity;
  /** Authoring commentary — never render in the UI. */
  note?: string;
}

export interface Competitor {
  id: string;
  name: string;
  type: string;
  near_locations: string[];
}

export interface ScrapedListing {
  id: string;
  competitor_id: string;
  raw_name: string;
  price: number;
  platform: Platform;
  scraped_at: string;
}

export interface MatchSignals {
  name_similarity: number;
  price_delta_pct: number;
  category_match: boolean;
}

export interface MatchQueueEntry {
  id: string;
  our_item_id: string;
  listing_id: string;
  confidence: number;
  tier: ConfidenceTier;
  signals: MatchSignals;
  status: MatchStatus;
  /** Authoring commentary (traps, cross-language cases) — never render in the UI. */
  note?: string;
}

export type RecommendationType =
  | "price_increase"
  | "price_decrease"
  | "channel_fix"
  | "kill_promo"
  | "hold";

export interface RecommendationJustification {
  summary: string;
  competitor_median?: number;
  our_price_vs_market?: string;
  units_trend_90d_pct?: number;
  elasticity?: Elasticity;
  est_monthly_margin_impact_usd?: number;
  risk?: RiskLevel;
}

export interface Recommendation {
  id: string;
  type: RecommendationType;
  item_id: string;
  channel: Channel;
  location_ids: string[];
  current_price: number;
  proposed_price: number;
  justification: RecommendationJustification;
  status: RecommendationStatus;
}

export interface MockData {
  meta: Meta;
  chain: Chain;
  menu_items: MenuItem[];
  competitors: Competitor[];
  scraped_listings: ScrapedListing[];
  match_queue: MatchQueueEntry[];
  recommendations: Recommendation[];
}
