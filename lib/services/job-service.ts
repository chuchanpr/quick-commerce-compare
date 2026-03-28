import { readJobs, writeJobs } from "@/lib/storage";
import { RefreshJobInput, RefreshJobRecord } from "@/lib/types";

const defaultJobs: RefreshJobRecord[] = [
  {
    id: "bangalore-search-default",
    kind: "search",
    target: "milk, bread, eggs",
    nextRunAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    status: "idle"
  },
  {
    id: "bangalore-cart-default",
    kind: "cart",
    target: "weekly staples",
    nextRunAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    status: "idle"
  }
];

function makeId(input: RefreshJobInput) {
  const slug = input.target.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "job";
  return `${input.kind}-${slug}-${Date.now()}`;
}

export async function loadJobs() {
  const jobs = await readJobs();
  if (jobs.length) {
    return jobs;
  }

  await writeJobs(defaultJobs);
  return defaultJobs;
}

export async function createJob(input: RefreshJobInput) {
  const jobs = await loadJobs();
  const created: RefreshJobRecord = {
    id: makeId(input),
    kind: input.kind,
    target: input.target,
    nextRunAt: input.nextRunAt,
    status: "idle"
  };
  const updated = [...jobs, created];
  await writeJobs(updated);
  return updated;
}

export async function updateJob(id: string, patch: Partial<RefreshJobInput>) {
  const jobs = await loadJobs();
  const updated = jobs.map((job) =>
    job.id === id
      ? {
          ...job,
          ...patch
        }
      : job
  );
  await writeJobs(updated);
  return updated;
}

export async function deleteJob(id: string) {
  const jobs = await loadJobs();
  const updated = jobs.filter((job) => job.id !== id);
  await writeJobs(updated);
  return updated;
}

export async function markJobRun(id: string, status: RefreshJobRecord["status"]) {
  const jobs = await loadJobs();
  const updated = jobs.map((job) =>
    job.id === id
      ? {
          ...job,
          status,
          lastRunAt: new Date().toISOString(),
          nextRunAt: new Date(Date.now() + 30 * 60 * 1000).toISOString()
        }
      : job
  );

  await writeJobs(updated);
  return updated;
}