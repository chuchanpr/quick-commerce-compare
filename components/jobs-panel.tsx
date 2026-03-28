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
  const [draft, setDraft] = useState<RefreshJobInput>({
    kind: "search",
    target: "",
    nextRunAt: ""
  });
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
    await onCreateJob({
      ...draft,
      target: draft.target.trim(),
      nextRunAt: draft.nextRunAt || undefined
    });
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
    await onUpdateJob(id, {
      kind: job.kind,
      target: job.target.trim(),
      nextRunAt: job.nextRunAt || undefined
    });
    setBusyId(null);
  }

  async function remove(id: string) {
    setBusyId(id);
    await onDeleteJob(id);
    setBusyId(null);
  }

  return (
    <section className="rounded-lg border border-line bg-surface shadow-panel">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold text-text">Refresh jobs</h2>
        <p className="mt-1 text-sm text-muted">Create, edit, and remove local refresh schedules.</p>
      </div>

      <div className="border-b border-line px-5 py-4">
        <div className="grid gap-3 md:grid-cols-[120px_1fr_220px_120px]">
          <select
            value={draft.kind}
            onChange={(event) => setDraft((current) => ({ ...current, kind: event.target.value as RefreshJobInput["kind"] }))}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-text"
          >
            <option value="search">search</option>
            <option value="cart">cart</option>
          </select>
          <input
            value={draft.target}
            onChange={(event) => setDraft((current) => ({ ...current, target: event.target.value }))}
            placeholder="Target or query"
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-text"
          />
          <input
            type="datetime-local"
            value={draft.nextRunAt ?? ""}
            onChange={(event) => setDraft((current) => ({ ...current, nextRunAt: event.target.value }))}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-text"
          />
          <button
            type="button"
            onClick={create}
            disabled={busyId === "create"}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-white transition hover:bg-stone-600 disabled:opacity-60"
          >
            Add job
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-stone-50 text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Target</th>
              <th className="px-5 py-3 font-medium">Type</th>
              <th className="px-5 py-3 font-medium">Next run</th>
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {jobDrafts.map((job) => (
              <tr key={job.id}>
                <td className="px-5 py-4">
                  <input
                    value={job.target}
                    onChange={(event) => updateDraft(job.id, { target: event.target.value })}
                    className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-text"
                  />
                </td>
                <td className="px-5 py-4">
                  <select
                    value={job.kind}
                    onChange={(event) => updateDraft(job.id, { kind: event.target.value as RefreshJobInput["kind"] })}
                    className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-text"
                  >
                    <option value="search">search</option>
                    <option value="cart">cart</option>
                  </select>
                </td>
                <td className="px-5 py-4">
                  <input
                    type="datetime-local"
                    value={job.nextRunAt}
                    onChange={(event) => updateDraft(job.id, { nextRunAt: event.target.value })}
                    className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-text"
                  />
                </td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => save(job.id)}
                      disabled={busyId === job.id}
                      className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-white transition hover:bg-stone-600 disabled:opacity-60"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(job.id)}
                      disabled={busyId === job.id}
                      className="inline-flex h-9 items-center justify-center rounded-md border border-line px-3 text-sm font-medium text-text transition hover:bg-stone-50 disabled:opacity-60"
                    >
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}