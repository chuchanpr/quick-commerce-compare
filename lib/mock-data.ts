import {
  CartComparisonResponse,
  CartComparisonTotals,
  CartLineInput,
  ComparisonRow,
  PlatformId,
  PlatformOffer,
  SearchComparisonResponse
} from "@/lib/types";
import { supportedPlatforms } from "@/lib/platforms";

const platformMeta: Array<{
  id: PlatformId;
  name: string;
  multiplier: number;
  fee: number;
  discountRate: number;
  etaMinutes: number;
  status: "healthy" | "stale" | "experimental";
}> = [
  { id: "zepto", name: "Zepto", multiplier: 1, fee: 18, discountRate: 0.05, etaMinutes: 12, status: "healthy" },
  { id: "blinkit", name: "Blinkit", multiplier: 1.03, fee: 22, discountRate: 0.04, etaMinutes: 10, status: "healthy" },
  { id: "instamart", name: "Instamart", multiplier: 1.01, fee: 16, discountRate: 0.03, etaMinutes: 15, status: "healthy" },
  { id: "amazon", name: "Amazon India", multiplier: 1.08, fee: 0, discountRate: 0.02, etaMinutes: 180, status: "stale" },
  { id: "bbnow", name: "BB Now", multiplier: 1.04, fee: 20, discountRate: 0.03, etaMinutes: 22, status: "experimental" }
];

function nowIso() {
  return new Date().toISOString();
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function hash(value: string) {
  return Array.from(value).reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 1), 0);
}

function inferBrand(value: string) {
  const first = value.trim().split(/\s+/)[0];
  return first ? titleCase(first) : "Store brand";
}

function inferSize(index: number) {
  const sizes = ["500 g", "1 L", "1 kg", "2 kg", "12 pcs"];
  return sizes[index % sizes.length];
}

function buildOffer(query: string, platformIndex: number, rowIndex: number): PlatformOffer {
  const meta = platformMeta[platformIndex];
  const seed = hash(`${query}-${meta.id}-${rowIndex}`);
  const listedPrice = 28 + (seed % 160);
  const salePrice = Math.max(18, listedPrice - (8 + (seed % 12)));
  const couponSavings = meta.id === "amazon" ? 0 : 2 + (seed % 6);

  return {
    platformId: meta.id,
    platformName: meta.name,
    productUrl: `https://example.com/${meta.id}/${slugify(query)}`,
    listedPrice,
    salePrice,
    couponSavings,
    deliveryFee: meta.fee,
    etaMinutes: meta.etaMinutes + rowIndex,
    inStock: true,
    status: meta.status,
    scrapedAt: nowIso(),
    freshnessLabel: meta.status === "healthy" ? "Fresh snapshot" : meta.status === "stale" ? "Last successful retry" : "Experimental adapter",
    breakdown: [
      { label: "Sale price", amount: salePrice },
      { label: "Delivery", amount: meta.fee },
      { label: "Coupon", amount: -couponSavings }
    ]
  };
}

function buildRow(query: string, variant: string, rowIndex: number): ComparisonRow {
  const titled = titleCase(query);
  const offers = platformMeta.slice(0, rowIndex === 0 ? 4 : 3).map((_, platformIndex) => buildOffer(`${query}-${variant}`, platformIndex, rowIndex));
  const lowestEffectivePrice = Math.min(
    ...offers.map((offer) => (offer.salePrice ?? offer.listedPrice) + (offer.deliveryFee ?? 0) - (offer.couponSavings ?? 0))
  );

  return {
    match: {
      canonicalId: `${slugify(query)}-${rowIndex}`,
      query,
      title: rowIndex === 0 ? titled : `${titled} ${variant}`,
      brand: inferBrand(query),
      sizeLabel: inferSize(rowIndex),
      confidence: rowIndex === 0 ? "high" : "medium"
    },
    offers,
    lowestEffectivePrice
  };
}

export function getSearchComparison(searchTerm: string): SearchComparisonResponse {
  const cleanSearch = searchTerm.trim() || "milk";
  const rows = [buildRow(cleanSearch, "standard pack", 0), buildRow(cleanSearch, "value pack", 1)];

  return {
    city: "Bengaluru",
    postalCode: "560001",
    searchTerm: cleanSearch,
    rows,
    supportedPlatforms,
    warnings: [
      "Experimental adapters may return partial or stale results.",
      "Platforms that require login should use your own stored browser session."
    ]
  };
}

function buildCartTotal(lines: CartLineInput[], platformIndex: number): CartComparisonTotals {
  const meta = platformMeta[platformIndex];
  const subtotal = lines.reduce((sum, line, lineIndex) => {
    const base = 24 + (hash(`${line.query}-${lineIndex}`) % 120);
    return sum + Math.round(base * meta.multiplier) * line.quantity;
  }, 0);
  const discounts = Math.round(subtotal * meta.discountRate);
  const unavailableItems =
    meta.status === "experimental"
      ? lines.filter((line, index) => index % 3 === 2).map((line) => titleCase(line.query))
      : [];
  const fees = subtotal > 600 ? 0 : meta.fee;

  return {
    platformId: meta.id,
    platformName: meta.name,
    subtotal,
    fees,
    discounts,
    total: subtotal + fees - discounts,
    unavailableItems,
    status: meta.status
  };
}

export function getCartComparison(lines?: CartLineInput[]): CartComparisonResponse {
  const effectiveLines = lines?.length
    ? lines.map((line) => ({ query: line.query.trim(), quantity: line.quantity }))
    : [
        { query: "amul butter 500g", quantity: 1 },
        { query: "tomato 1kg", quantity: 2 },
        { query: "aashirvaad atta 5kg", quantity: 1 }
      ];

  return {
    city: "Bengaluru",
    postalCode: "560001",
    lines: effectiveLines,
    totals: platformMeta.map((_, platformIndex) => buildCartTotal(effectiveLines, platformIndex)),
    warnings: [
      "Cart totals are generated from the latest successful snapshot per platform.",
      "Experimental adapters may skip some items from the cart."
    ]
  };
}