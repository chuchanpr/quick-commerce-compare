export type PlatformStatus = "healthy" | "stale" | "blocked" | "experimental";

export type MatchConfidence = "high" | "medium" | "low";

export type SearchResultDepth = 3 | 5 | 10;

export type PlatformId =
  | "zepto"
  | "blinkit"
  | "instamart"
  | "amazon"
  | "bbnow"
  | "flipkart-minutes"
  | "jiomart"
  | "dunzo";

export interface PlatformDefinition {
  id: PlatformId;
  name: string;
  coverage: "stable" | "experimental";
  supportsCartSync: boolean;
  notes: string;
}

export interface PriceComponent {
  label: string;
  amount: number;
}

export interface CartFeeItem {
  id: string;
  label: string;
  amount: number;
  type: "fee" | "discount";
  source?: "platform" | "scaffold";
}

export interface ProductMatch {
  canonicalId: string;
  query: string;
  title: string;
  brand?: string;
  sizeLabel?: string;
  confidence: MatchConfidence;
  image?: string;
}

export interface PlatformOffer {
  platformId: PlatformId;
  platformName: string;
  productUrl: string;
  title?: string;
  imageUrl?: string;
  listedPrice: number;
  salePrice?: number;
  discountAmount?: number;
  discountPercent?: number;
  couponSavings?: number;
  deliveryFee?: number;
  etaMinutes?: number;
  inStock: boolean;
  status: PlatformStatus;
  scrapedAt: string;
  freshnessLabel: string;
  breakdown: PriceComponent[];
}

export interface ComparisonRow {
  match: ProductMatch;
  offers: PlatformOffer[];
  lowestEffectivePrice?: number;
}

export interface RawPlatformResult {
  platformId: PlatformId;
  platformName: string;
  productId: string;
  title: string;
  brand?: string;
  sizeLabel?: string;
  imageUrl?: string;
  productUrl: string;
  listedPrice: number;
  salePrice?: number;
  discountAmount?: number;
  discountPercent?: number;
  couponSavings?: number;
  deliveryFee?: number;
  etaMinutes?: number;
  inStock: boolean;
  status: PlatformStatus;
  isExactMatch: boolean;
}

export interface PlatformRawResultsGroup {
  platformId: PlatformId;
  platformName: string;
  results: RawPlatformResult[];
}

export interface SearchComparisonResponse {
  city: string;
  postalCode: string;
  searchTerm: string;
  resultDepth: SearchResultDepth;
  rows: ComparisonRow[];
  groupedRows: ComparisonRow[];
  rawResultsByPlatform: PlatformRawResultsGroup[];
  supportedPlatforms: PlatformDefinition[];
  warnings: string[];
}

export interface CartLineInput {
  query: string;
  quantity: number;
}

export interface CartComparisonTotals {
  platformId: PlatformId;
  platformName: string;
  subtotal: number;
  fees: number;
  discounts: number;
  total: number;
  unavailableItems: string[];
  status: PlatformStatus;
  feeBreakdown: CartFeeItem[];
}

export interface CartComparisonResponse {
  city: string;
  postalCode: string;
  lines: CartLineInput[];
  totals: CartComparisonTotals[];
  warnings: string[];
}

export interface RefreshJobRecord {
  id: string;
  kind: "search" | "cart";
  target: string;
  lastRunAt?: string;
  nextRunAt?: string;
  status: "idle" | "running" | "failed";
}

export interface RefreshJobInput {
  kind: "search" | "cart";
  target: string;
  nextRunAt?: string;
}
