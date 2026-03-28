"use client";

import { CartLineInput } from "@/lib/types";

interface CartBuilderProps {
  lines: CartLineInput[];
  onChange: (lines: CartLineInput[]) => void;
  onCompare: () => void;
  isLoading: boolean;
}

export function CartBuilder({ lines, onChange, onCompare, isLoading }: CartBuilderProps) {
  function updateLine(index: number, patch: Partial<CartLineInput>) {
    onChange(lines.map((line, lineIndex) => (lineIndex === index ? { ...line, ...patch } : line)));
  }

  function addLine() {
    onChange([...lines, { query: "", quantity: 1 }]);
  }

  function removeLine(index: number) {
    if (lines.length === 1) {
      onChange([{ query: "", quantity: 1 }]);
      return;
    }

    onChange(lines.filter((_, lineIndex) => lineIndex !== index));
  }

  return (
    <section className="rounded-lg border border-line bg-surface p-5 shadow-panel">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <h2 className="text-lg font-semibold text-text">Cart comparison</h2>
          <p className="mt-1 text-sm text-muted">Add items and compare full basket totals.</p>
        </div>
        <button
          type="button"
          onClick={addLine}
          className="inline-flex h-10 items-center justify-center rounded-md border border-line px-3 text-sm font-medium text-text transition hover:bg-stone-50"
        >
          Add item
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {lines.map((line, index) => (
          <div key={index} className="grid gap-3 md:grid-cols-[1fr_92px_88px]">
            <input
              value={line.query}
              onChange={(event) => updateLine(index, { query: event.target.value })}
              placeholder="Product name"
              className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-stone-200"
            />
            <input
              type="number"
              min={1}
              value={line.quantity}
              onChange={(event) => updateLine(index, { quantity: Number(event.target.value) || 1 })}
              className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-stone-200"
            />
            <button
              type="button"
              onClick={() => removeLine(index)}
              className="inline-flex h-10 items-center justify-center rounded-md border border-line px-3 text-sm font-medium text-text transition hover:bg-stone-50"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onCompare}
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-white transition hover:bg-stone-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Comparing..." : "Compare cart"}
        </button>
      </div>
    </section>
  );
}