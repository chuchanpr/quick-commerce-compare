"use client";

import { useMemo, useState } from "react";
import { CartBuilder } from "@/components/cart-builder";
import { CartSummary } from "@/components/cart-summary";
import { ComparisonTable } from "@/components/comparison-table";
import { JobsPanel } from "@/components/jobs-panel";
import { PlatformRawResults } from "@/components/platform-raw-results";
import { PlatformStrip } from "@/components/platform-strip";
import { SearchPanel } from "@/components/search-panel";
import {
  CartComparisonResponse,
  CartLineInput,
  PlatformDefinition,
  RefreshJobInput,
  RefreshJobRecord,
  SearchComparisonResponse,
  SearchResultDepth
} from "@/lib/types";

interface DashboardClientProps {
  initialSearchData: SearchComparisonResponse;
  initialCartData: CartComparisonResponse;
  platforms: PlatformDefinition[];
  jobs: RefreshJobRecord[];
}

export function DashboardClient({
  initialSearchData,
  initialCartData,
  platforms,
  jobs
}: DashboardClientProps) {
  const [searchData, setSearchData] = useState(initialSearchData);
  const [cartData, setCartData] = useState(initialCartData);
  const [searchTerm, setSearchTerm] = useState(initialSearchData.searchTerm);
  const [postalCode, setPostalCode] = useState(initialSearchData.postalCode);
  const [resultDepth, setResultDepth] = useState<SearchResultDepth>(initialSearchData.resultDepth);
  const [cartLines, setCartLines] = useState<CartLineInput[]>(initialCartData.lines);
  const [jobRows, setJobRows] = useState<RefreshJobRecord[]>(jobs);
  const [isSearching, setIsSearching] = useState(false);
  const [isComparingCart, setIsComparingCart] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const activeCartLines = useMemo(
    () => cartLines.filter((line) => line.query.trim().length > 0),
    [cartLines]
  );
  const rawResultCount = useMemo(
    () => searchData.rawResultsByPlatform.reduce((sum, group) => sum + group.results.length, 0),
    [searchData.rawResultsByPlatform]
  );

  async function handleSearch() {
    if (!searchTerm.trim()) {
      setSearchError("Enter a product name to compare.");
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchTerm.trim())}&depth=${resultDepth}`);
      if (!response.ok) {
        throw new Error("Search request failed.");
      }

      const payload = (await response.json()) as SearchComparisonResponse;
      setSearchData({ ...payload, postalCode });
      setActionMessage(`Loaded ${payload.resultDepth} results per platform for ${payload.searchTerm}.`);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "Unable to compare products right now.");
    } finally {
      setIsSearching(false);
    }
  }

  async function handleCartCompare() {
    if (!activeCartLines.length) {
      setCartError("Add at least one cart item before comparing.");
      return;
    }

    setIsComparingCart(true);
    setCartError(null);

    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: activeCartLines })
      });

      if (!response.ok) {
        throw new Error("Cart comparison failed.");
      }

      const payload = (await response.json()) as CartComparisonResponse;
      setCartData({ ...payload, postalCode });
      setActionMessage(`Compared ${payload.lines.length} cart items across platforms.`);
    } catch (error) {
      setCartError(error instanceof Error ? error.message : "Unable to compare cart totals right now.");
    } finally {
      setIsComparingCart(false);
    }
  }

  function handleAddToCart(query: string) {
    setCartLines((current) => {
      const existingIndex = current.findIndex((line) => line.query.toLowerCase() === query.toLowerCase());
      if (existingIndex >= 0) {
        return current.map((line, index) =>
          index === existingIndex ? { ...line, quantity: line.quantity + 1 } : line
        );
      }

      return [...current, { query, quantity: 1 }];
    });
    setActionMessage(`${query} added to cart.`);
  }

  async function updateJobs(method: "POST" | "PATCH" | "DELETE", body: object) {
    const response = await fetch("/api/jobs", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error("Job update failed.");
    }

    const payload = (await response.json()) as RefreshJobRecord[];
    setJobRows(payload);
  }

  async function handleCreateJob(input: RefreshJobInput) {
    await updateJobs("POST", input);
    setActionMessage(`Refresh job created for ${input.target}.`);
  }

  async function handleUpdateJob(id: string, input: Partial<RefreshJobInput>) {
    await updateJobs("PATCH", { id, ...input });
    setActionMessage("Refresh job updated.");
  }

  async function handleDeleteJob(id: string) {
    await updateJobs("DELETE", { id });
    setActionMessage("Refresh job removed.");
  }

  return (
    <div className="space-y-6 py-6">
      <section className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <SearchPanel
          query={searchTerm}
          postalCode={postalCode}
          resultDepth={resultDepth}
          onQueryChange={setSearchTerm}
          onPostalCodeChange={setPostalCode}
          onResultDepthChange={setResultDepth}
          onSearch={handleSearch}
          isLoading={isSearching}
          error={searchError}
        />
        <CartBuilder
          lines={cartLines}
          onChange={setCartLines}
          onCompare={handleCartCompare}
          isLoading={isComparingCart}
        />
      </section>

      {actionMessage ? (
        <div className="rounded-2xl border border-violet-200 bg-white/80 px-4 py-3 text-sm text-primary shadow-panel">
          {actionMessage}
        </div>
      ) : null}

      {cartError ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">{cartError}</p>
      ) : null}

      <section className="grid gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-line bg-white px-4 py-3">
          <div className="text-sm text-muted">Search</div>
          <div className="mt-1 font-medium text-text">{searchData.searchTerm}</div>
        </div>
        <div className="rounded-xl border border-line bg-white px-4 py-3">
          <div className="text-sm text-muted">Exact groups</div>
          <div className="mt-1 font-medium text-text">{searchData.groupedRows.length}</div>
        </div>
        <div className="rounded-xl border border-line bg-white px-4 py-3">
          <div className="text-sm text-muted">Fetched results</div>
          <div className="mt-1 font-medium text-text">{rawResultCount}</div>
        </div>
        <div className="rounded-xl border border-line bg-white px-4 py-3">
          <div className="text-sm text-muted">Result depth</div>
          <div className="mt-1 font-medium text-text">Top {searchData.resultDepth} per platform</div>
        </div>
      </section>

      <PlatformStrip platforms={platforms} />
      <ComparisonTable data={searchData} onAddToCart={handleAddToCart} />
      <PlatformRawResults groups={searchData.rawResultsByPlatform} onAddToCart={handleAddToCart} />
      <CartSummary data={{ ...cartData, lines: activeCartLines.length ? activeCartLines : cartData.lines }} />
      <div className="rounded-2xl border border-line/60 bg-white/70 p-4 shadow-panel">
        <JobsPanel
          jobs={jobRows}
          onCreateJob={handleCreateJob}
          onUpdateJob={handleUpdateJob}
          onDeleteJob={handleDeleteJob}
        />
      </div>

      <div className="fixed inset-x-4 bottom-4 z-20 rounded-2xl bg-text px-4 py-3 text-white shadow-2xl md:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wide text-white/70">Cart</div>
            <div className="text-sm font-semibold">{activeCartLines.length} items ready to compare</div>
          </div>
          <button
            type="button"
            onClick={handleCartCompare}
            disabled={isComparingCart || !activeCartLines.length}
            className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isComparingCart ? "Working..." : "Compare cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
