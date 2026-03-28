import { loadJobs, markJobRun } from "@/lib/services/job-service";
import { getCartComparison, getSearchComparison } from "@/lib/mock-data";
import { writeCartCache, writeSearchCache } from "@/lib/storage";

async function main() {
  const jobs = await loadJobs();

  for (const job of jobs) {
    await markJobRun(job.id, "running");

    if (job.kind === "search") {
      await writeSearchCache(getSearchComparison(job.target));
    } else {
      await writeCartCache(getCartComparison());
    }

    await markJobRun(job.id, "idle");
  }

  console.log(`Executed ${jobs.length} refresh jobs`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
