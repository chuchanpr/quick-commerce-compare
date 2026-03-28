import { PlatformDefinition } from "@/lib/types";

export function PlatformStrip({ platforms }: { platforms: PlatformDefinition[] }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-text">Platforms</h2>
        <p className="text-sm text-muted">Tap into stable platforms first, then use experimental ones as fallbacks.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {platforms.map((platform) => (
          <div key={platform.id} className="rounded-2xl border border-line bg-surface p-4 shadow-panel">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-sm font-semibold text-primary">
                {platform.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="font-medium text-text">{platform.name}</div>
                <div className="text-xs text-muted">{platform.coverage}</div>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted">{platform.notes}</p>
          </div>
        ))}
      </div>
    </section>
  );
}