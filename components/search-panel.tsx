"use client";

interface SearchPanelProps {
  query: string;
  postalCode: string;
  onQueryChange: (value: string) => void;
  onPostalCodeChange: (value: string) => void;
  onSearch: () => void;
  isLoading: boolean;
  error?: string | null;
}

export function SearchPanel({
  query,
  postalCode,
  onQueryChange,
  onPostalCodeChange,
  onSearch,
  isLoading,
  error
}: SearchPanelProps) {
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch();
  }

  return (
    <form onSubmit={onSubmit} className="rounded-lg border border-line bg-surface p-5 shadow-panel">
      <div className="border-b border-line pb-4">
        <h2 className="text-lg font-semibold text-text">Product search</h2>
        <p className="mt-1 text-sm text-muted">Compare one product across available platforms.</p>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_160px_auto] md:items-end">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-text">Product</span>
          <input
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-stone-200"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search milk, rice, atta, detergent"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-text">PIN code</span>
          <input
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-stone-200"
            value={postalCode}
            onChange={(event) => onPostalCodeChange(event.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-white transition hover:bg-stone-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Searching..." : "Compare product"}
        </button>
      </div>

      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
    </form>
  );
}