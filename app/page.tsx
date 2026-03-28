import { DashboardClient } from "@/components/dashboard-client";
import {
  loadCartComparison,
  loadPlatformSummary,
  loadSearchComparison
} from "@/lib/services/comparison-service";
import { loadJobs } from "@/lib/services/job-service";

export default async function HomePage() {
  const [searchData, cartData, platforms, jobs] = await Promise.all([
    loadSearchComparison("amul butter"),
    loadCartComparison(),
    loadPlatformSummary(),
    loadJobs()
  ]);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-4 md:px-6 md:pb-10">
      <header className="rounded-2xl bg-white/80 p-4 shadow-panel backdrop-blur md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Quick Compare Bengaluru</p>
            <h1 className="mt-1 text-2xl font-semibold text-text md:text-3xl">Find the cheapest basket before you order.</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Compare exact matches first, inspect raw platform results next, and keep your cart totals visible while you browse.
            </p>
          </div>
          <div className="inline-flex items-center rounded-full bg-violet-50 px-4 py-2 text-sm font-medium text-primary">
            Delivering to Bengaluru
          </div>
        </div>
      </header>

      <DashboardClient
        initialSearchData={searchData}
        initialCartData={cartData}
        platforms={platforms}
        jobs={jobs}
      />
    </main>
  );
}