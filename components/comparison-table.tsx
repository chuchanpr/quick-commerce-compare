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
    <section className="rounded-lg border border-line bg-surface shadow-panel">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold text-text">Exact-match comparison</h2>
        <p className="mt-1 text-sm text-muted">
          Showing exact size or variant matches for <span className="font-medium text-text">{data.searchTerm}</span> in {data.postalCode}, {data.city}.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-stone-50 text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-5 py-3 font-medium">Best price</th>
              <th className="px-5 py-3 font-medium">Offers</th>
              <th className="px-5 py-3 font-medium">Cart</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.match.canonicalId} className="align-top">
                <td className="px-5 py-4">
                  <div className="flex items-start gap-3">
                    {row.match.image ? (
                      <img src={row.match.image} alt={row.match.title} className="h-16 w-16 rounded-md border border-line object-cover" />
                    ) : null}
                    <div>
                      <div className="font-medium text-text">{row.match.title}</div>
                      <div className="mt-1 text-muted">
                        {row.match.brand ?? "Unknown brand"} | {row.match.sizeLabel ?? "Size pending"}
                      </div>
                      <div className="mt-2 text-xs text-muted">Match confidence: {row.match.confidence}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 font-medium text-text">{formatCurrency(row.lowestEffectivePrice)}</td>
                <td className="px-5 py-4">
                  <div className="space-y-3">
                    {row.offers.map((offer) => (
                      <div key={`${row.match.canonicalId}-${offer.platformId}`} className="border border-line p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex gap-3">
                            {offer.imageUrl ? (
                              <img src={offer.imageUrl} alt={offer.title ?? offer.platformName} className="h-14 w-14 rounded-md border border-line object-cover" />
                            ) : null}
                            <div>
                              <div className="font-medium text-text">{offer.platformName}</div>
                              <div className="mt-1 text-xs text-muted">{offer.title ?? row.match.title}</div>
                            </div>
                          </div>
                          <span className="text-xs text-muted">{offer.status}</span>
                        </div>
                        <div className="mt-3 grid gap-1 text-sm text-muted md:grid-cols-3">
                          <span>Listed: {formatCurrency(offer.listedPrice)}</span>
                          <span>Now: {formatCurrency(offer.salePrice ?? offer.listedPrice)}</span>
                          <span>Discount: {offer.discountPercent ?? 0}%</span>
                          <span>Delivery: {formatCurrency(offer.deliveryFee)}</span>
                          <span>ETA: {offer.etaMinutes ?? "?"} min</span>
                          <span>{offer.inStock ? "In stock" : "Out of stock"}</span>
                        </div>
                        <div className="mt-2 flex gap-3 text-xs">
                          <a href={offer.productUrl} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">
                            View product
                          </a>
                          <span className="text-muted">{offer.freshnessLabel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => onAddToCart(`${row.match.title} ${row.match.sizeLabel ?? ""}`.trim())}
                    className="inline-flex h-9 items-center justify-center rounded-md border border-line px-3 text-sm font-medium text-text transition hover:bg-stone-50"
                  >
                    Add to cart
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}