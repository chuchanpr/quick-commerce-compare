"use client";

import { useMemo, useState } from "react";
import { CartComparisonResponse, CartFeeItem } from "@/lib/types";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function createExtraFee(platformId: string, type: CartFeeItem["type"]): CartFeeItem {
  return {
    id: `${platformId}-${type}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    label: type === "fee" ? "Custom fee" : "Custom discount",
    amount: type === "fee" ? 10 : 20,
    type,
    source: "scaffold"
  };
}

export function CartSummary({ data }: { data: CartComparisonResponse }) {
  const [extraFeesByPlatform, setExtraFeesByPlatform] = useState<Record<string, CartFeeItem[]>>({});

  const totals = useMemo(
    () =>
      data.totals.map((total) => {
        const extraFees = extraFeesByPlatform[total.platformId] ?? [];
        const combinedBreakdown = [...total.feeBreakdown, ...extraFees];
        const feeTotal = combinedBreakdown
          .filter((item) => item.type === "fee")
          .reduce((sum, item) => sum + item.amount, 0);
        const discountTotal = combinedBreakdown
          .filter((item) => item.type === "discount")
          .reduce((sum, item) => sum + item.amount, 0);

        return {
          ...total,
          feeBreakdown: combinedBreakdown,
          fees: feeTotal,
          discounts: discountTotal,
          total: total.subtotal + feeTotal - discountTotal
        };
      }),
    [data.totals, extraFeesByPlatform]
  );

  function addExtraLine(platformId: string, type: CartFeeItem["type"]) {
    setExtraFeesByPlatform((current) => ({
      ...current,
      [platformId]: [...(current[platformId] ?? []), createExtraFee(platformId, type)]
    }));
  }

  function updateExtraLine(platformId: string, feeId: string, patch: Partial<CartFeeItem>) {
    setExtraFeesByPlatform((current) => ({
      ...current,
      [platformId]: (current[platformId] ?? []).map((item) => (item.id === feeId ? { ...item, ...patch } : item))
    }));
  }

  function removeExtraLine(platformId: string, feeId: string) {
    setExtraFeesByPlatform((current) => ({
      ...current,
      [platformId]: (current[platformId] ?? []).filter((item) => item.id !== feeId)
    }));
  }

  return (
    <section className="rounded-xl border border-line bg-white">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold text-text">Cart totals</h2>
        <p className="mt-1 text-sm text-muted">
          {data.lines.length} items prepared for {data.postalCode}, {data.city}.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm text-muted">
          {data.lines.map((line, index) => (
            <span key={`${line.query}-${index}`}>{line.quantity} x {line.query}</span>
          ))}
        </div>
      </div>
      <div className="space-y-4 px-5 py-4">
        {totals.map((total) => (
          <article key={total.platformId} className="rounded-xl border border-line p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="font-medium text-text">{total.platformName}</div>
                <div className="mt-1 text-sm text-muted">{total.status}</div>
              </div>
              <div className="grid gap-2 text-right text-sm text-muted">
                <div>
                  <div className="text-sm text-muted">Total</div>
                  <div className="text-lg font-semibold text-text">{formatCurrency(total.total)}</div>
                </div>
                <div>Net after all discounts and added planning fees.</div>
              </div>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-muted md:grid-cols-4">
              <div>Subtotal: {formatCurrency(total.subtotal)}</div>
              <div>Fees: {formatCurrency(total.fees)}</div>
              <div>Discounts: -{formatCurrency(total.discounts)}</div>
              <div>{total.unavailableItems.length ? total.unavailableItems.join(", ") : "All items available"}</div>
            </div>
            <div className="mt-4 rounded-lg border border-line bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-text">Fee breakdown</div>
                  <div className="mt-1 text-sm text-muted">Platform fees are read-only. Added rows are local planning scaffolds.</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => addExtraLine(total.platformId, "fee")}
                    className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-text transition hover:bg-white"
                  >
                    Add fee
                  </button>
                  <button
                    type="button"
                    onClick={() => addExtraLine(total.platformId, "discount")}
                    className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-text transition hover:bg-white"
                  >
                    Add discount
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {total.feeBreakdown.map((item) => {
                  const isScaffold = item.source === "scaffold";

                  return (
                    <div key={item.id} className="rounded-lg border border-line bg-white p-3">
                      <div className="grid gap-3 md:grid-cols-[1.4fr_0.7fr_0.5fr_auto] md:items-center">
                        {isScaffold ? (
                          <label className="space-y-1 text-sm text-muted">
                            <span>Label</span>
                            <input
                              value={item.label}
                              onChange={(event) => updateExtraLine(total.platformId, item.id, { label: event.target.value })}
                              className="w-full rounded-md border border-line bg-background px-3 py-2 text-sm text-text outline-none focus:border-text"
                            />
                          </label>
                        ) : (
                          <div>
                            <div className="text-sm text-muted">Label</div>
                            <div className="mt-1 text-sm font-medium text-text">{item.label}</div>
                          </div>
                        )}

                        {isScaffold ? (
                          <label className="space-y-1 text-sm text-muted">
                            <span>Amount</span>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={item.amount}
                              onChange={(event) => updateExtraLine(total.platformId, item.id, { amount: Number(event.target.value) || 0 })}
                              className="w-full rounded-md border border-line bg-background px-3 py-2 text-sm text-text outline-none focus:border-text"
                            />
                          </label>
                        ) : (
                          <div>
                            <div className="text-sm text-muted">Amount</div>
                            <div className="mt-1 text-sm font-medium text-text">
                              {item.type === "discount" ? `-${formatCurrency(item.amount)}` : formatCurrency(item.amount)}
                            </div>
                          </div>
                        )}

                        {isScaffold ? (
                          <label className="space-y-1 text-sm text-muted">
                            <span>Type</span>
                            <select
                              value={item.type}
                              onChange={(event) =>
                                updateExtraLine(total.platformId, item.id, { type: event.target.value as CartFeeItem["type"] })
                              }
                              className="w-full rounded-md border border-line bg-background px-3 py-2 text-sm text-text outline-none focus:border-text"
                            >
                              <option value="fee">Fee</option>
                              <option value="discount">Discount</option>
                            </select>
                          </label>
                        ) : (
                          <div>
                            <div className="text-sm text-muted">Type</div>
                            <div className="mt-1 text-sm font-medium text-text">{item.type}</div>
                          </div>
                        )}

                        <div className="flex items-end justify-between gap-3 md:justify-end">
                          <div className="text-sm text-muted">{item.source === "platform" ? "Platform" : "Local"}</div>
                          {isScaffold ? (
                            <button
                              type="button"
                              onClick={() => removeExtraLine(total.platformId, item.id)}
                              className="rounded-md border border-line px-3 py-2 text-sm font-medium text-text transition hover:bg-background"
                            >
                              Remove
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 grid gap-3 border-t border-line pt-4 text-sm text-muted md:grid-cols-3">
                <div>
                  <div className="text-sm font-medium text-text">Fee lines</div>
                  <div className="mt-1">{total.feeBreakdown.filter((item) => item.type === "fee").length}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-text">Discount lines</div>
                  <div className="mt-1">{total.feeBreakdown.filter((item) => item.type === "discount").length}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-text">Scaffold lines</div>
                  <div className="mt-1">{total.feeBreakdown.filter((item) => item.source === "scaffold").length}</div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
