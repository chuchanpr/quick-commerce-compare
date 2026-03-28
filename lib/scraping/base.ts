import { PlatformOffer, PlatformStatus, ProductMatch } from "@/lib/types";

export interface SearchContext {
  city: string;
  postalCode: string;
  query: string;
}

export interface CartContext {
  city: string;
  postalCode: string;
  lines: Array<{ query: string; quantity: number }>;
}

export interface SearchResult {
  match: ProductMatch;
  offers: PlatformOffer[];
}

export interface CartResult {
  platformId: string;
  total: number;
}

export interface ScraperAdapter {
  id: string;
  name: string;
  status: PlatformStatus;
  supportsCart: boolean;
  search(context: SearchContext): Promise<SearchResult[]>;
  compareCart?(context: CartContext): Promise<CartResult | null>;
}
