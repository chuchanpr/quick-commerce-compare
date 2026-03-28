import { PlatformDefinition } from "@/lib/types";

export function PlatformStrip({ platforms }: { platforms: PlatformDefinition[] }) {
  return (
    <section className="rounded-lg border border-line bg-surface shadow-panel">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold text-text">Platforms</h2>
        <p className="mt-1 text-sm text-muted">Stable adapters are preferred. Experimental ones may be incomplete.</p>
      </div>
      <div className="divide-y divide-line">
        {platforms.map((platform) => (
          <div key={platform.id} className="grid gap-2 px-5 py-4 md:grid-cols-[180px_120px_1fr] md:items-start">
            <div className="font-medium text-text">{platform.name}</div>
            <div className="text-sm text-muted">{platform.coverage}</div>
            <div className="text-sm text-muted">{platform.notes}</div>
          </div>
        ))}
      </div>
    </section>
  );
}