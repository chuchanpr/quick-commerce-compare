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

  function addScaffoldFee(platformId: string) {
    setExtraFeesByPlatform((current) => ({
      ...current,
      [platformId]: [
        ...(current[platformId] ?? []),
        {
          id: `${platformId}-extra-${Date.now()}`,
          label: "Scaffold fee",
          amount: 12,
          type: "fee"
        }
      ]
    }));
  }

  function removeLastScaffoldFee(platformId: string) {
    setExtraFeesByPlatform((current) => ({
      ...current,
      [platformId]: (current[platformId] ?? []).slice(0, -1)
    }));
  }

  return (
    <section className="rounded-lg border border-line bg-surface shadow-panel">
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
          <article key={total.platformId} className="rounded-lg border border-line p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="font-medium text-text">{total.platformName}</div>
                <div className="mt-1 text-xs text-muted">{total.status}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted">Total</div>
                <div className="text-lg font-semibold text-text">{formatCurrency(total.total)}</div>
              </div>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-muted md:grid-cols-4">
              <div>Subtotal: {formatCurrency(total.subtotal)}</div>
              <div>Fees: {formatCurrency(total.fees)}</div>
              <div>Discounts: -{formatCurrency(total.discounts)}</div>
              <div>{total.unavailableItems.length ? total.unavailableItems.join(", ") : "All items available"}</div>
            </div>
            <div className="mt-4 rounded-md bg-stone-50 p-3">
              <div className="mb-2 text-sm font-medium text-text">Fee breakdown</div>
              <div className="space-y-2 text-sm text-muted">
                {total.feeBreakdown.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3">
                    <span>{item.label}</span>
                    <span>{item.type === "discount" ? `-${formatCurrency(item.amount)}` : formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => addScaffoldFee(total.platformId)}
                  className="rounded-md border border-line px-3 py-1 text-sm text-text transition hover:bg-white"
                >
                  Add scaffold fee
                </button>
                <button
                  type="button"
                  onClick={() => removeLastScaffoldFee(total.platformId)}
                  className="rounded-md border border-line px-3 py-1 text-sm text-text transition hover:bg-white"
                >
                  Remove last scaffold fee
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}