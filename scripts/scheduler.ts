import { loadJobs } from "@/lib/services/job-service";
import { getCartComparison, getSearchComparison } from "@/lib/mock-data";
import { writeCartCache, writeSearchCache } from "@/lib/storage";

async function tick() {
  const jobs = await loadJobs();

  for (const job of jobs) {
    if (!job.nextRunAt) {
      continue;
    }

    const due = new Date(job.nextRunAt).getTime() <= Date.now();
    if (!due) {
      continue;
    }

    if (job.kind === "search") {
      await writeSearchCache(getSearchComparison(job.target));
    } else {
      await writeCartCache(getCartComparison());
    }
  }
}

setInterval(() => {
  tick().catch((error) => console.error("Scheduler tick failed", error));
}, 60000);

tick().catch((error) => {
  console.error(error);
  process.exit(1);
});
