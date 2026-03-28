import { CartComparisonResponse } from "@/lib/types";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

export function CartSummary({ data }: { data: CartComparisonResponse }) {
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
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-stone-50 text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Platform</th>
              <th className="px-5 py-3 font-medium">Subtotal</th>
              <th className="px-5 py-3 font-medium">Fees</th>
              <th className="px-5 py-3 font-medium">Discounts</th>
              <th className="px-5 py-3 font-medium">Total</th>
              <th className="px-5 py-3 font-medium">Availability</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.totals.map((total) => (
              <tr key={total.platformId}>
                <td className="px-5 py-4">
                  <div className="font-medium text-text">{total.platformName}</div>
                  <div className="mt-1 text-xs text-muted">{total.status}</div>
                </td>
                <td className="px-5 py-4 text-muted">{formatCurrency(total.subtotal)}</td>
                <td className="px-5 py-4 text-muted">{formatCurrency(total.fees)}</td>
                <td className="px-5 py-4 text-muted">-{formatCurrency(total.discounts)}</td>
                <td className="px-5 py-4 font-medium text-text">{formatCurrency(total.total)}</td>
                <td className="px-5 py-4 text-muted">
                  {total.unavailableItems.length ? total.unavailableItems.join(", ") : "All items available"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}