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

function effectivePrice(listedPrice?: number, salePrice?: number, deliveryFee?: number) {
  return (salePrice ?? listedPrice ?? 0) + (deliveryFee ?? 0);
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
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
          <div className="text-sm text-muted">Best exact matches</div>
          <h2 className="mt-1 text-xl font-semibold text-text">Compare the clearest like-for-like results.</h2>
        </div>
        <div className="text-sm text-muted">{rows.length} exact groups</div>
      </div>
      <div className="grid gap-4">
        {rows.map((row) => {
          const bestDiscount = Math.max(...row.offers.map((offer) => offer.discountPercent ?? 0));
          const fastestEta = Math.min(...row.offers.map((offer) => offer.etaMinutes ?? Number.POSITIVE_INFINITY));
          const availableOffers = row.offers.filter((offer) => offer.inStock).length;

          return (
            <article key={row.match.canonicalId} className="rounded-lg border border-line bg-white p-5">
              <div className="flex flex-col gap-4 border-b border-line pb-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-4">
                  {row.match.image ? (
                    <img src={row.match.image} alt={row.match.title} className="h-20 w-20 rounded-md border border-line object-cover" />
                  ) : null}
                  <div className="space-y-2">
                    <div>
                      <div className="text-sm text-muted">Exact match</div>
                      <h3 className="mt-1 text-lg font-semibold text-text">{row.match.title}</h3>
                    </div>
                    <div className="grid gap-1 text-sm text-muted">
                      <span>{row.match.brand ?? "Unknown brand"} | {row.match.sizeLabel ?? "Size pending"}</span>
                      <span>Confidence {row.match.confidence}</span>
                      <span>{row.offers.length} platforms matched for this exact pack size</span>
                    </div>
                  </div>
                </div>
                <div className="grid min-w-[240px] gap-3 border border-line bg-background px-4 py-4">
                  <div>
                    <div className="text-xs text-muted">Best effective price</div>
                    <div className="mt-1 text-2xl font-semibold text-text">{formatCurrency(row.lowestEffectivePrice)}</div>
                  </div>
                  <div className="grid gap-2 text-sm text-muted sm:grid-cols-3 lg:grid-cols-1">
                    <div>In stock: {availableOffers}/{row.offers.length}</div>
                    <div>Best discount: {bestDiscount}%</div>
                    <div>Fastest ETA: {Number.isFinite(fastestEta) ? `${fastestEta} min` : "N/A"}</div>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3 xl:grid-cols-2">
                {row.offers.map((offer) => {
                  const livePrice = offer.salePrice ?? offer.listedPrice;
                  const savings = (offer.discountAmount ?? 0) + (offer.couponSavings ?? 0);

                  return (
                    <div key={`${row.match.canonicalId}-${offer.platformId}`} className="border border-line bg-background p-4">
                      <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                        <div className="flex gap-3">
                          {offer.imageUrl ? (
                            <img
                              src={offer.imageUrl}
                              alt={offer.title ?? offer.platformName}
                              className="h-16 w-16 rounded-md border border-line object-cover"
                            />
                          ) : null}
                          <div className="space-y-1">
                            <div className="font-medium text-text">{offer.platformName}</div>
                            <div className="text-sm text-text">{offer.title ?? row.match.title}</div>
                            <div className="grid gap-1 text-xs text-muted">
                              <span>{offer.freshnessLabel}</span>
                              <span>Scraped {formatTime(offer.scrapedAt)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="grid gap-2 text-right text-xs text-muted">
                          <div className="border border-line px-2 py-1">{offer.status}</div>
                          <div>{offer.inStock ? "Ready to order" : "Currently unavailable"}</div>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
                        <div className="space-y-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="border border-line bg-white px-3 py-3">
                              <div className="text-xs text-muted">Live price</div>
                              <div className="mt-1 text-xl font-semibold text-text">{formatCurrency(livePrice)}</div>
                              {offer.salePrice && offer.salePrice < offer.listedPrice ? (
                                <div className="mt-1 text-sm text-muted line-through">{formatCurrency(offer.listedPrice)}</div>
                              ) : null}
                            </div>
                            <div className="border border-line bg-white px-3 py-3">
                              <div className="text-xs text-muted">Total savings</div>
                              <div className="mt-1 text-xl font-semibold text-text">{formatCurrency(savings)}</div>
                              <div className="mt-1 text-sm text-muted">
                                {offer.discountPercent ?? 0}% offer
                                {offer.couponSavings ? ` + ${formatCurrency(offer.couponSavings)} coupon` : ""}
                              </div>
                            </div>
                          </div>

                          <div className="grid gap-2 text-sm text-muted sm:grid-cols-2">
                            <div>Listed price: {formatCurrency(offer.listedPrice)}</div>
                            <div>Effective price: {formatCurrency(effectivePrice(offer.listedPrice, offer.salePrice, offer.deliveryFee))}</div>
                            <div>Delivery fee: {formatCurrency(offer.deliveryFee)}</div>
                            <div>ETA: {offer.etaMinutes ?? "?"} min</div>
                            <div>Availability: {offer.inStock ? "In stock" : "Out of stock"}</div>
                            <div>Listing link: opens on {offer.platformName}</div>
                          </div>
                        </div>

                        <div className="border border-line bg-white px-3 py-3">
                          <div className="text-sm font-medium text-text">Price breakdown</div>
                          <div className="mt-3 space-y-2 text-sm text-muted">
                            {offer.breakdown.map((item) => (
                              <div key={`${offer.platformId}-${item.label}`} className="flex items-center justify-between gap-3">
                                <span>{item.label}</span>
                                <span>{item.amount < 0 ? `-${formatCurrency(Math.abs(item.amount))}` : formatCurrency(item.amount)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3 text-sm">
                        <a
                          href={offer.productUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="border border-line px-3 py-2 font-medium text-text transition hover:bg-white"
                        >
                          View product
                        </a>
                        <button
                          type="button"
                          onClick={() => onAddToCart(`${offer.title ?? row.match.title} ${row.match.sizeLabel ?? ""}`.trim())}
                          className="bg-text px-3 py-2 font-medium text-white transition hover:opacity-90"
                        >
                          Add to cart
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
