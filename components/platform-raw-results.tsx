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
    <section className="space-y-4">
      <div>
        <div className="text-sm font-medium text-primary">Browse more options</div>
        <h2 className="mt-1 text-xl font-semibold text-text">All fetched results from each platform.</h2>
      </div>
      <div className="space-y-4">
        {groups.map((group) => (
          <div key={group.platformId} className="rounded-[28px] bg-surface p-5 shadow-panel md:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-text">{group.platformName}</h3>
                <p className="text-sm text-muted">{group.results.length} fetched items</p>
              </div>
              <div className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-primary">Raw results</div>
            </div>
            <div className="mt-4 space-y-3">
              {group.results.map((result) => (
                <div key={result.productId} className="rounded-2xl border border-line bg-background p-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex gap-3">
                      {result.imageUrl ? (
                        <img src={result.imageUrl} alt={result.title} className="h-16 w-16 rounded-xl border border-line object-cover" />
                      ) : null}
                      <div>
                        <div className="font-medium text-text">{result.title}</div>
                        <div className="mt-1 text-sm text-muted">{result.brand ?? "Unknown brand"} | {result.sizeLabel ?? "Size pending"}</div>
                        <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted">
                          <span className="rounded-full bg-white px-2 py-1">{result.isExactMatch ? "Exact match" : "Extra result"}</span>
                          <span className="rounded-full bg-white px-2 py-1">{result.inStock ? "In stock" : "Out of stock"}</span>
                          <span className="rounded-full bg-white px-2 py-1">ETA {result.etaMinutes ?? "?"} min</span>
                        </div>
                      </div>
                    </div>
                    <div className="min-w-[220px] text-sm text-muted">
                      <div>Listed: {formatCurrency(result.listedPrice)}</div>
                      <div>Now: {formatCurrency(result.salePrice ?? result.listedPrice)}</div>
                      <div>Discount: {result.discountAmount ? `${formatCurrency(result.discountAmount)} (${result.discountPercent}% off)` : "N/A"}</div>
                      <div>Delivery: {formatCurrency(result.deliveryFee)}</div>
                      <div className="mt-3 flex flex-wrap gap-3">
                        <a href={result.productUrl} target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-2">
                          View product
                        </a>
                        <button
                          type="button"
                          onClick={() => onAddToCart(`${result.title} ${result.sizeLabel ?? ""}`.trim())}
                          className="rounded-xl border border-line px-3 py-1.5 font-medium text-text transition hover:bg-white"
                        >
                          Add to cart
                        </button>
                      </div>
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