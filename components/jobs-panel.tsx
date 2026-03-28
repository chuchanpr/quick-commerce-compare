"use client";

import { useEffect, useState } from "react";
import { RefreshJobInput, RefreshJobRecord } from "@/lib/types";

interface JobsPanelProps {
  jobs: RefreshJobRecord[];
  onCreateJob: (input: RefreshJobInput) => Promise<void>;
  onUpdateJob: (id: string, input: Partial<RefreshJobInput>) => Promise<void>;
  onDeleteJob: (id: string) => Promise<void>;
}

interface JobDraft {
  id: string;
  kind: RefreshJobInput["kind"];
  target: string;
  nextRunAt: string;
}

export function JobsPanel({ jobs, onCreateJob, onUpdateJob, onDeleteJob }: JobsPanelProps) {
  const [draft, setDraft] = useState<RefreshJobInput>({ kind: "search", target: "", nextRunAt: "" });
  const [jobDrafts, setJobDrafts] = useState<JobDraft[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setJobDrafts(
      jobs.map((job) => ({
        id: job.id,
        kind: job.kind,
        target: job.target,
        nextRunAt: job.nextRunAt ? job.nextRunAt.slice(0, 16) : ""
      }))
    );
  }, [jobs]);

  async function create() {
    if (!draft.target.trim()) {
      return;
    }

    setBusyId("create");
    await onCreateJob({ ...draft, target: draft.target.trim(), nextRunAt: draft.nextRunAt || undefined });
    setDraft({ kind: "search", target: "", nextRunAt: "" });
    setBusyId(null);
  }

  function updateDraft(id: string, patch: Partial<JobDraft>) {
    setJobDrafts((current) => current.map((job) => (job.id === id ? { ...job, ...patch } : job)));
  }

  async function save(id: string) {
    const job = jobDrafts.find((entry) => entry.id === id);
    if (!job || !job.target.trim()) {
      return;
    }

    setBusyId(id);
    await onUpdateJob(id, { kind: job.kind, target: job.target.trim(), nextRunAt: job.nextRunAt || undefined });
    setBusyId(null);
  }

  async function remove(id: string) {
    setBusyId(id);
    await onDeleteJob(id);
    setBusyId(null);
  }

  return (
    <section className="space-y-4">
      <div>
        <div className="text-sm font-medium text-primary">Background refresh</div>
        <h2 className="mt-1 text-lg font-semibold text-text">Manage jobs</h2>
      </div>

      <div className="rounded-2xl border border-line bg-background p-4">
        <div className="grid gap-3 md:grid-cols-[120px_1fr_220px_120px]">
          <select
            value={draft.kind}
            onChange={(event) => setDraft((current) => ({ ...current, kind: event.target.value as RefreshJobInput["kind"] }))}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-text"
          >
            <option value="search">search</option>
            <option value="cart">cart</option>
          </select>
          <input
            value={draft.target}
            onChange={(event) => setDraft((current) => ({ ...current, target: event.target.value }))}
            placeholder="Target or query"
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-text"
          />
          <input
            type="datetime-local"
            value={draft.nextRunAt ?? ""}
            onChange={(event) => setDraft((current) => ({ ...current, nextRunAt: event.target.value }))}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-text"
          />
          <button
            type="button"
            onClick={create}
            disabled={busyId === "create"}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60"
          >
            Add job
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {jobDrafts.map((job) => (
          <div key={job.id} className="rounded-2xl border border-line bg-background p-4">
            <div className="grid gap-3 md:grid-cols-[120px_1fr_220px_auto] md:items-center">
              <select
                value={job.kind}
                onChange={(event) => updateDraft(job.id, { kind: event.target.value as RefreshJobInput["kind"] })}
                className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-text"
              >
                <option value="search">search</option>
                <option value="cart">cart</option>
              </select>
              <input
                value={job.target}
                onChange={(event) => updateDraft(job.id, { target: event.target.value })}
                className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-text"
              />
              <input
                type="datetime-local"
                value={job.nextRunAt}
                onChange={(event) => updateDraft(job.id, { nextRunAt: event.target.value })}
                className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-text"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => save(job.id)}
                  disabled={busyId === job.id}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => remove(job.id)}
                  disabled={busyId === job.id}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-line px-4 text-sm font-medium text-text disabled:opacity-60"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}