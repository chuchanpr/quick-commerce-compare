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

  const activeCartLines = useMemo(
    () => cartLines.filter((line) => line.query.trim().length > 0),
    [cartLines]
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
  }

  async function handleUpdateJob(id: string, input: Partial<RefreshJobInput>) {
    await updateJobs("PATCH", { id, ...input });
  }

  async function handleDeleteJob(id: string) {
    await updateJobs("DELETE", { id });
  }

  return (
    <div className="space-y-6 py-6">
      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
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

      {cartError ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">{cartError}</p>
      ) : null}

      <PlatformStrip platforms={platforms} />
      <ComparisonTable data={searchData} onAddToCart={handleAddToCart} />
      <PlatformRawResults groups={searchData.rawResultsByPlatform} onAddToCart={handleAddToCart} />
      <CartSummary data={{ ...cartData, lines: activeCartLines.length ? activeCartLines : cartData.lines }} />
      <JobsPanel
        jobs={jobRows}
        onCreateJob={handleCreateJob}
        onUpdateJob={handleUpdateJob}
        onDeleteJob={handleDeleteJob}
      />
    </div>
  );
}