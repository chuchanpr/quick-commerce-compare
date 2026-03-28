"use client";

import { SearchComparisonResponse } from "@/lib/types";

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

interface ComparisonTableProps {
  data: SearchComparisonResponse;
  onAddToCart: (query: string) => void;
}

export function ComparisonTable({ data, onAddToCart }: ComparisonTableProps) {
  const rows = data.groupedRows.length ? data.groupedRows : data.rows;

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-primary">Best exact matches</div>
          <h2 className="mt-1 text-xl font-semibold text-text">Compare the clearest like-for-like results.</h2>
        </div>
        <div className="text-sm text-muted">{rows.length} exact groups</div>
      </div>
      <div className="grid gap-4">
        {rows.map((row) => (
          <article key={row.match.canonicalId} className="rounded-[28px] bg-surface p-5 shadow-panel md:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex items-start gap-4">
                {row.match.image ? (
                  <img src={row.match.image} alt={row.match.title} className="h-20 w-20 rounded-2xl border border-line object-cover" />
                ) : null}
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-primary">Exact match</div>
                  <h3 className="mt-1 text-lg font-semibold text-text">{row.match.title}</h3>
                  <p className="mt-1 text-sm text-muted">{row.match.brand ?? "Unknown brand"} | {row.match.sizeLabel ?? "Size pending"}</p>
                  <p className="mt-2 text-xs text-muted">Confidence: {row.match.confidence}</p>
                </div>
              </div>
              <div className="rounded-2xl bg-violet-50 px-4 py-3 text-right">
                <div className="text-xs text-muted">Best effective price</div>
                <div className="mt-1 text-2xl font-semibold text-text">{formatCurrency(row.lowestEffectivePrice)}</div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {row.offers.map((offer) => (
                <div key={`${row.match.canonicalId}-${offer.platformId}`} className="rounded-2xl border border-line bg-background p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      {offer.imageUrl ? (
                        <img src={offer.imageUrl} alt={offer.title ?? offer.platformName} className="h-14 w-14 rounded-xl border border-line object-cover" />
                      ) : null}
                      <div>
                        <div className="font-medium text-text">{offer.platformName}</div>
                        <div className="mt-1 text-xs text-muted">{offer.title ?? row.match.title}</div>
                      </div>
                    </div>
                    <span className="rounded-full bg-white px-2 py-1 text-xs text-muted">{offer.status}</span>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
                    <div>Listed: {formatCurrency(offer.listedPrice)}</div>
                    <div>Now: {formatCurrency(offer.salePrice ?? offer.listedPrice)}</div>
                    <div>Discount: {offer.discountPercent ?? 0}%</div>
                    <div>Delivery: {formatCurrency(offer.deliveryFee)}</div>
                    <div>ETA: {offer.etaMinutes ?? "?"} min</div>
                    <div>{offer.inStock ? "In stock" : "Out of stock"}</div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    <a href={offer.productUrl} target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-2">
                      View product
                    </a>
                    <button
                      type="button"
                      onClick={() => onAddToCart(`${offer.title ?? row.match.title} ${row.match.sizeLabel ?? ""}`.trim())}
                      className="rounded-xl border border-line px-3 py-1.5 font-medium text-text transition hover:bg-white"
                    >
                      Add to cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}