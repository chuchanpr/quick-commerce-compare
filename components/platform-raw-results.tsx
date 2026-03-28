"use client";

import { PlatformRawResultsGroup } from "@/lib/types";

function formatCurrency(value?: number) {
  if (value === undefined) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

interface PlatformRawResultsProps {
  groups: PlatformRawResultsGroup[];
  onAddToCart: (query: string) => void;
}

export function PlatformRawResults({ groups, onAddToCart }: PlatformRawResultsProps) {
  return (
    <section className="rounded-lg border border-line bg-surface shadow-panel">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold text-text">All platform results</h2>
        <p className="mt-1 text-sm text-muted">Browse every fetched result per platform, including items not merged into the exact-match comparison.</p>
      </div>
      <div className="space-y-5 px-5 py-4">
        {groups.map((group) => (
          <div key={group.platformId} className="rounded-lg border border-line">
            <div className="border-b border-line bg-stone-50 px-4 py-3">
              <h3 className="font-medium text-text">{group.platformName}</h3>
            </div>
            <div className="divide-y divide-line">
              {group.results.map((result) => (
                <div key={result.productId} className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex gap-3">
                    {result.imageUrl ? (
                      <img src={result.imageUrl} alt={result.title} className="h-16 w-16 rounded-md border border-line object-cover" />
                    ) : null}
                    <div>
                      <div className="font-medium text-text">{result.title}</div>
                      <div className="mt-1 text-sm text-muted">
                        {result.brand ?? "Unknown brand"} | {result.sizeLabel ?? "Size pending"}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
                        <span>{result.isExactMatch ? "Used in grouped comparison" : "Raw extra result"}</span>
                        <span>{result.inStock ? "In stock" : "Out of stock"}</span>
                        <span>ETA {result.etaMinutes ?? "?"} min</span>
                      </div>
                    </div>
                  </div>
                  <div className="min-w-[220px] text-sm text-muted">
                    <div>Listed: {formatCurrency(result.listedPrice)}</div>
                    <div>Now: {formatCurrency(result.salePrice ?? result.listedPrice)}</div>
                    <div>Discount: {result.discountAmount ? `${formatCurrency(result.discountAmount)} (${result.discountPercent}% off)` : "N/A"}</div>
                    <div>Delivery: {formatCurrency(result.deliveryFee)}</div>
                    <div className="mt-3 flex gap-3">
                      <a href={result.productUrl} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">
                        View product
                      </a>
                      <button
                        type="button"
                        onClick={() => onAddToCart(`${result.title} ${result.sizeLabel ?? ""}`.trim())}
                        className="rounded-md border border-line px-3 py-1 text-text transition hover:bg-stone-50"
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}