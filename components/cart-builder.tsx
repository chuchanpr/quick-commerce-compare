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
    <section className="rounded-[28px] bg-surface p-5 shadow-panel md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-primary">Basket builder</div>
          <h2 className="mt-1 text-xl font-semibold text-text">Keep your cart ready.</h2>
        </div>
        <button
          type="button"
          onClick={addLine}
          className="inline-flex h-10 items-center justify-center rounded-2xl border border-line px-4 text-sm font-medium text-text transition hover:bg-violet-50"
        >
          Add item
        </button>
      </div>

      <div className="mt-5 space-y-3">
        {lines.map((line, index) => (
          <div key={index} className="rounded-2xl border border-line bg-background p-3">
            <div className="grid gap-3 sm:grid-cols-[1fr_110px_100px]">
              <input
                value={line.query}
                onChange={(event) => updateLine(index, { query: event.target.value })}
                placeholder="Product name"
                className="w-full rounded-xl border border-line bg-white px-3 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-violet-100"
              />
              <input
                type="number"
                min={1}
                value={line.quantity}
                onChange={(event) => updateLine(index, { quantity: Number(event.target.value) || 1 })}
                className="w-full rounded-xl border border-line bg-white px-3 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-violet-100"
              />
              <button
                type="button"
                onClick={() => removeLine(index)}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-line px-3 text-sm font-medium text-text transition hover:bg-stone-50"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onCompare}
          disabled={isLoading}
          className="inline-flex h-12 items-center justify-center rounded-2xl bg-accent px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Comparing..." : "Compare cart"}
        </button>
      </div>
    </section>
  );
}