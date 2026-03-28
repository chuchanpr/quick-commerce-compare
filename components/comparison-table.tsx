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
  return (
    <section className="rounded-lg border border-line bg-surface shadow-panel">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold text-text">Product results</h2>
        <p className="mt-1 text-sm text-muted">
          Showing matches for <span className="font-medium text-text">{data.searchTerm}</span> in {data.postalCode}, {data.city}.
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
            {data.rows.map((row) => (
              <tr key={row.match.canonicalId} className="align-top">
                <td className="px-5 py-4">
                  <div className="font-medium text-text">{row.match.title}</div>
                  <div className="mt-1 text-muted">
                    {row.match.brand ?? "Unknown brand"} | {row.match.sizeLabel ?? "Size pending"}
                  </div>
                  <div className="mt-2 text-xs text-muted">Match confidence: {row.match.confidence}</div>
                </td>
                <td className="px-5 py-4 font-medium text-text">
                  {formatCurrency(row.lowestEffectivePrice)}
                </td>
                <td className="px-5 py-4">
                  <div className="space-y-3">
                    {row.offers.map((offer) => (
                      <div key={`${row.match.canonicalId}-${offer.platformId}`} className="border border-line p-3">
                        <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                          <span className="font-medium text-text">{offer.platformName}</span>
                          <span className="text-xs text-muted">{offer.status}</span>
                        </div>
                        <div className="mt-2 grid gap-1 text-sm text-muted md:grid-cols-3">
                          <span>Price: {formatCurrency(offer.salePrice ?? offer.listedPrice)}</span>
                          <span>Delivery: {formatCurrency(offer.deliveryFee)}</span>
                          <span>ETA: {offer.etaMinutes ?? "?"} min</span>
                        </div>
                        <div className="mt-1 text-xs text-muted">{offer.freshnessLabel}</div>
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