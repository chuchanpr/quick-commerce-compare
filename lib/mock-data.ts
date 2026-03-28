import {
  CartComparisonResponse,
  CartComparisonTotals,
  CartFeeItem,
  CartLineInput,
  ComparisonRow,
  PlatformId,
  PlatformOffer,
  PlatformRawResultsGroup,
  RawPlatformResult,
  SearchComparisonResponse,
  SearchResultDepth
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

const exactVariants = [
  { label: "500 g", suffix: "Classic" },
  { label: "1 kg", suffix: "Family Pack" }
];

const extraVariants = [
  { label: "750 g", suffix: "Value Pack" },
  { label: "2 kg", suffix: "Combo Pack" },
  { label: "12 pcs", suffix: "Essentials Pack" },
  { label: "1 L", suffix: "Fresh Pack" },
  { label: "6 pcs", suffix: "Mini Pack" }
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

function buildImageUrl(title: string) {
  return `https://placehold.co/96x96/f5f5f4/1c1917?text=${encodeURIComponent(title.slice(0, 18))}`;
}

function computePrice(seed: string, platformIndex: number) {
  const meta = platformMeta[platformIndex];
  const value = hash(`${seed}-${meta.id}`);
  const listedPrice = 48 + (value % 140);
  const discountAmount = 6 + (value % 20);
  const salePrice = Math.max(18, listedPrice - discountAmount);
  const discountPercent = Math.round((discountAmount / listedPrice) * 100);
  const couponSavings = value % 3 === 0 ? 10 + (value % 12) : 0;

  return {
    listedPrice,
    salePrice,
    discountAmount,
    discountPercent,
    couponSavings,
    deliveryFee: meta.fee,
    etaMinutes: meta.etaMinutes + (value % 4)
  };
}

function toOffer(result: RawPlatformResult): PlatformOffer {
  return {
    platformId: result.platformId,
    platformName: result.platformName,
    productUrl: result.productUrl,
    title: result.title,
    imageUrl: result.imageUrl,
    listedPrice: result.listedPrice,
    salePrice: result.salePrice,
    discountAmount: result.discountAmount,
    discountPercent: result.discountPercent,
    couponSavings: result.couponSavings,
    deliveryFee: result.deliveryFee,
    etaMinutes: result.etaMinutes,
    inStock: result.inStock,
    status: result.status,
    scrapedAt: nowIso(),
    freshnessLabel: result.status === "healthy" ? "Fresh snapshot" : result.status === "stale" ? "Last successful retry" : "Experimental adapter",
    breakdown: [
      { label: "Sale price", amount: result.salePrice ?? result.listedPrice },
      { label: "Delivery", amount: result.deliveryFee ?? 0 },
      { label: "Discount", amount: -(result.discountAmount ?? 0) },
      { label: "Coupon", amount: -(result.couponSavings ?? 0) }
    ]
  };
}

function buildExactResult(query: string, platformIndex: number, variantIndex: number): RawPlatformResult {
  const meta = platformMeta[platformIndex];
  const titled = titleCase(query);
  const variant = exactVariants[variantIndex];
  const title = `${titled} ${variant.suffix}`;
  const pricing = computePrice(`${query}-${variant.label}-${variantIndex}`, platformIndex);

  return {
    platformId: meta.id,
    platformName: meta.name,
    productId: `${meta.id}-${slugify(query)}-${slugify(variant.label)}`,
    title,
    brand: inferBrand(query),
    sizeLabel: variant.label,
    imageUrl: buildImageUrl(title),
    productUrl: `https://example.com/${meta.id}/${slugify(`${query}-${variant.label}`)}`,
    listedPrice: pricing.listedPrice,
    salePrice: pricing.salePrice,
    discountAmount: pricing.discountAmount,
    discountPercent: pricing.discountPercent,
    couponSavings: pricing.couponSavings,
    deliveryFee: pricing.deliveryFee,
    etaMinutes: pricing.etaMinutes,
    inStock: true,
    status: meta.status,
    isExactMatch: true
  };
}

function buildExtraResult(query: string, platformIndex: number, resultIndex: number): RawPlatformResult {
  const meta = platformMeta[platformIndex];
  const titled = titleCase(query);
  const variant = extraVariants[resultIndex % extraVariants.length];
  const title = `${titled} ${variant.suffix}`;
  const pricing = computePrice(`${query}-${variant.label}-extra-${resultIndex}`, platformIndex);

  return {
    platformId: meta.id,
    platformName: meta.name,
    productId: `${meta.id}-${slugify(query)}-extra-${resultIndex}`,
    title,
    brand: inferBrand(query),
    sizeLabel: variant.label,
    imageUrl: buildImageUrl(title),
    productUrl: `https://example.com/${meta.id}/${slugify(`${query}-extra-${resultIndex}`)}`,
    listedPrice: pricing.listedPrice,
    salePrice: pricing.salePrice,
    discountAmount: pricing.discountAmount,
    discountPercent: pricing.discountPercent,
    couponSavings: pricing.couponSavings,
    deliveryFee: pricing.deliveryFee,
    etaMinutes: pricing.etaMinutes,
    inStock: resultIndex % 4 !== 3,
    status: meta.status,
    isExactMatch: false
  };
}

function buildRawResultsByPlatform(searchTerm: string, resultDepth: SearchResultDepth): PlatformRawResultsGroup[] {
  return platformMeta.map((platform, platformIndex) => {
    const results: RawPlatformResult[] = [];

    for (let exactIndex = 0; exactIndex < exactVariants.length && results.length < resultDepth; exactIndex += 1) {
      results.push(buildExactResult(searchTerm, platformIndex, exactIndex));
    }

    let extraIndex = 0;
    while (results.length < resultDepth) {
      results.push(buildExtraResult(searchTerm, platformIndex, extraIndex));
      extraIndex += 1;
    }

    return {
      platformId: platform.id,
      platformName: platform.name,
      results
    };
  });
}

function buildGroupedRows(searchTerm: string, rawResultsByPlatform: PlatformRawResultsGroup[]): ComparisonRow[] {
  return exactVariants.map((variant) => {
    const exactResults = rawResultsByPlatform
      .map((group) => group.results.find((result) => result.isExactMatch && result.sizeLabel === variant.label))
      .filter((result): result is RawPlatformResult => Boolean(result));

    const offers = exactResults.map(toOffer);
    const lowestEffectivePrice = Math.min(
      ...offers.map((offer) => (offer.salePrice ?? offer.listedPrice) + (offer.deliveryFee ?? 0))
    );

    return {
      match: {
        canonicalId: `${slugify(searchTerm)}-${slugify(variant.label)}`,
        query: searchTerm,
        title: titleCase(searchTerm),
        brand: inferBrand(searchTerm),
        sizeLabel: variant.label,
        confidence: "high",
        image: exactResults[0]?.imageUrl
      },
      offers,
      lowestEffectivePrice
    };
  });
}

export function getSearchComparison(searchTerm: string, resultDepth: SearchResultDepth = 5): SearchComparisonResponse {
  const cleanSearch = searchTerm.trim() || "milk";
  const rawResultsByPlatform = buildRawResultsByPlatform(cleanSearch, resultDepth);
  const groupedRows = buildGroupedRows(cleanSearch, rawResultsByPlatform);

  return {
    city: "Bengaluru",
    postalCode: "560001",
    searchTerm: cleanSearch,
    resultDepth,
    rows: groupedRows,
    groupedRows,
    rawResultsByPlatform,
    supportedPlatforms,
    warnings: [
      "Grouped comparison shows only exact size or variant matches.",
      "Raw platform sections include additional results that were not merged into the grouped view."
    ]
  };
}

function buildFeeBreakdown(platformIndex: number, subtotal: number, discounts: number): CartFeeItem[] {
  const meta = platformMeta[platformIndex];
  const handlingFee = subtotal > 500 ? 0 : 6 + platformIndex;
  const feeBreakdown: CartFeeItem[] = [
    { id: `${meta.id}-delivery`, label: "Delivery fee", amount: meta.fee, type: "fee", source: "platform" },
    { id: `${meta.id}-handling`, label: "Handling fee", amount: handlingFee, type: "fee", source: "platform" },
    { id: `${meta.id}-discount`, label: "Promotional savings", amount: discounts, type: "discount", source: "platform" }
  ];

  return feeBreakdown;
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
  const feeBreakdown = buildFeeBreakdown(platformIndex, subtotal, discounts);
  const fees = feeBreakdown.filter((item) => item.type === "fee").reduce((sum, item) => sum + item.amount, 0);

  return {
    platformId: meta.id,
    platformName: meta.name,
    subtotal,
    fees,
    discounts,
    total: subtotal + fees - discounts,
    unavailableItems,
    status: meta.status,
    feeBreakdown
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
