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
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 md:px-6">
      <header className="border-b border-line pb-4">
        <h1 className="text-2xl font-semibold text-text md:text-3xl">Quick Compare Bengaluru</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          Search a product, build a grocery cart, and compare price snapshots across Bengaluru quick-commerce platforms.
        </p>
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