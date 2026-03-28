"use client";

import { SearchResultDepth } from "@/lib/types";

interface SearchPanelProps {
  query: string;
  postalCode: string;
  resultDepth: SearchResultDepth;
  onQueryChange: (value: string) => void;
  onPostalCodeChange: (value: string) => void;
  onResultDepthChange: (value: SearchResultDepth) => void;
  onSearch: () => void;
  isLoading: boolean;
  error?: string | null;
}

export function SearchPanel({
  query,
  postalCode,
  resultDepth,
  onQueryChange,
  onPostalCodeChange,
  onResultDepthChange,
  onSearch,
  isLoading,
  error
}: SearchPanelProps) {
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch();
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[28px] bg-surface p-5 shadow-panel md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-primary">Search and compare</div>
          <h2 className="mt-1 text-2xl font-semibold text-text">Find the best match first.</h2>
        </div>
        <div className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-primary">Bengaluru</div>
      </div>

      <div className="mt-5 space-y-4">
        <input
          className="w-full rounded-2xl border border-line bg-background px-4 py-4 text-base text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-violet-100"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search milk, rice, atta, detergent"
        />

        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            className="w-full rounded-2xl border border-line bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-violet-100"
            value={postalCode}
            onChange={(event) => onPostalCodeChange(event.target.value)}
            placeholder="PIN code"
          />
          <select
            className="w-full rounded-2xl border border-line bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-violet-100"
            value={resultDepth}
            onChange={(event) => onResultDepthChange(Number(event.target.value) as SearchResultDepth)}
          >
            <option value={3}>Top 3 per platform</option>
            <option value={5}>Top 5 per platform</option>
            <option value={10}>Top 10 per platform</option>
          </select>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Searching..." : "Compare product"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-muted">
          <span className="rounded-full bg-violet-50 px-3 py-1">Exact matches first</span>
          <span className="rounded-full bg-orange-50 px-3 py-1">Raw platform results below</span>
          <span className="rounded-full bg-stone-100 px-3 py-1">Top {resultDepth} per platform</span>
        </div>
      </div>

      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
    </form>
  );
}