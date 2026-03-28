"use client";

import { PlatformRawResultsGroup, RawPlatformResult } from "@/lib/types";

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

function ResultCard({ result, onAddToCart }: { result: RawPlatformResult; onAddToCart: (query: string) => void }) {
  const livePrice = result.salePrice ?? result.listedPrice;
  const totalSavings = (result.discountAmount ?? 0) + (result.couponSavings ?? 0);

  return (
    <div className="border border-line bg-background p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex gap-3">
          {result.imageUrl ? (
            <img src={result.imageUrl} alt={result.title} className="h-16 w-16 rounded-md border border-line object-cover" />
          ) : null}
          <div className="space-y-2">
            <div>
              <div className="font-medium text-text">{result.title}</div>
              <div className="mt-1 text-sm text-muted">{result.brand ?? "Unknown brand"} | {result.sizeLabel ?? "Size pending"}</div>
            </div>
            <div className="grid gap-1 text-sm text-muted">
              <span>{result.isExactMatch ? "Exact match for the grouped compare view" : "Additional listing kept in raw results only"}</span>
              <span>{result.inStock ? "In stock" : "Out of stock"} | ETA {result.etaMinutes ?? "?"} min</span>
              <span>Status: {result.status}</span>
            </div>
          </div>
        </div>
        <div className="grid min-w-[280px] gap-3 border border-line bg-white px-4 py-4">
          <div className="flex items-end gap-2">
            <div className="text-lg font-semibold text-text">{formatCurrency(livePrice)}</div>
            {result.salePrice && result.salePrice < result.listedPrice ? (
              <div className="text-sm text-muted line-through">{formatCurrency(result.listedPrice)}</div>
            ) : null}
          </div>
          <div className="text-sm text-muted">
            Save {formatCurrency(totalSavings)}
            {result.discountPercent ? ` (${result.discountPercent}% off)` : ""}
            {result.couponSavings ? ` + ${formatCurrency(result.couponSavings)} coupon` : ""}
          </div>
          <div className="grid gap-2 text-sm text-muted sm:grid-cols-2">
            <div>Listed: {formatCurrency(result.listedPrice)}</div>
            <div>Delivery: {formatCurrency(result.deliveryFee)}</div>
            <div>Effective: {formatCurrency(livePrice + (result.deliveryFee ?? 0))}</div>
            <div>Link out ready</div>
          </div>
          <div className="grid gap-1 text-sm text-muted">
            <span>Direct product link opens the listing on {result.platformName}.</span>
            <span>Add to cart uses this exact listing title and pack size.</span>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <a
              href={result.productUrl}
              target="_blank"
              rel="noreferrer"
              className="border border-line px-3 py-2 font-medium text-text transition hover:bg-background"
            >
              View product
            </a>
            <button
              type="button"
              onClick={() => onAddToCart(`${result.title} ${result.sizeLabel ?? ""}`.trim())}
              className="bg-text px-3 py-2 font-medium text-white transition hover:opacity-90"
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PlatformRawResultsProps {
  groups: PlatformRawResultsGroup[];
  onAddToCart: (query: string) => void;
}

export function PlatformRawResults({ groups, onAddToCart }: PlatformRawResultsProps) {
  return (
    <section className="space-y-4">
      <div>
        <div className="text-sm text-muted">Browse more options</div>
        <h2 className="mt-1 text-xl font-semibold text-text">All fetched results from each platform.</h2>
      </div>
      <div className="space-y-4">
        {groups.map((group) => {
          const exactResults = group.results.filter((result) => result.isExactMatch);
          const additionalResults = group.results.filter((result) => !result.isExactMatch);

          return (
            <div key={group.platformId} className="rounded-lg border border-line bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-text">{group.platformName}</h3>
                  <p className="text-sm text-muted">{group.results.length} fetched items</p>
                </div>
                <div className="grid gap-1 text-right text-sm text-muted">
                  <div>{exactResults.length} exact</div>
                  <div>{additionalResults.length} additional</div>
                </div>
              </div>

              {exactResults.length ? (
                <div className="mt-4 space-y-3">
                  <div className="text-sm font-medium text-text">Exact matches</div>
                  {exactResults.map((result) => (
                    <ResultCard key={result.productId} result={result} onAddToCart={onAddToCart} />
                  ))}
                </div>
              ) : null}

              {additionalResults.length ? (
                <div className="mt-5 space-y-3">
                  <div className="text-sm font-medium text-text">Additional results</div>
                  {additionalResults.map((result) => (
                    <ResultCard key={result.productId} result={result} onAddToCart={onAddToCart} />
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
