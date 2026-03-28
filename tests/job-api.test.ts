import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { GET as getJobs, POST as createJob, PATCH as updateJob, DELETE as deleteJob } from "@/app/api/jobs/route";
import { loadJobs } from "@/lib/services/job-service";

async function jsonFromResponse(response: Response) {
  return response.json();
}

test("jobs API returns seeded jobs", async () => {
  const response = await getJobs();
  assert.equal(response.status, 200);
  const payload = await jsonFromResponse(response);
  assert.ok(Array.isArray(payload));
  assert.ok(payload.length >= 2);
});

test("jobs API rejects invalid create payloads", async () => {
  const request = new NextRequest("http://localhost/api/jobs", {
    method: "POST",
    body: JSON.stringify({ kind: "search" }),
    headers: { "Content-Type": "application/json" }
  });

  const response = await createJob(request);
  assert.equal(response.status, 400);
  const payload = await jsonFromResponse(response);
  assert.equal(payload.error, "Invalid job payload");
});

test("jobs API supports create, update, and delete", async () => {
  const createResponse = await createJob(
    new NextRequest("http://localhost/api/jobs", {
      method: "POST",
      body: JSON.stringify({ kind: "search", target: "test job", nextRunAt: "2026-03-29T10:15:00.000Z" }),
      headers: { "Content-Type": "application/json" }
    })
  );
  assert.equal(createResponse.status, 200);
  const createdJobs = await jsonFromResponse(createResponse);
  const created = createdJobs.find((job: { target: string }) => job.target === "test job");
  assert.ok(created);

  const patchResponse = await updateJob(
    new NextRequest("http://localhost/api/jobs", {
      method: "PATCH",
      body: JSON.stringify({ id: created.id, target: "test job updated", kind: "cart" }),
      headers: { "Content-Type": "application/json" }
    })
  );
  assert.equal(patchResponse.status, 200);
  const patchedJobs = await jsonFromResponse(patchResponse);
  const patched = patchedJobs.find((job: { id: string }) => job.id === created.id);
  assert.equal(patched.target, "test job updated");
  assert.equal(patched.kind, "cart");

  const deleteResponse = await deleteJob(
    new NextRequest("http://localhost/api/jobs", {
      method: "DELETE",
      body: JSON.stringify({ id: created.id }),
      headers: { "Content-Type": "application/json" }
    })
  );
  assert.equal(deleteResponse.status, 200);
  const deletedJobs = await jsonFromResponse(deleteResponse);
  assert.ok(!deletedJobs.some((job: { id: string }) => job.id === created.id));
});

test("loadJobs still returns a non-empty seed list after CRUD operations", async () => {
  const jobs = await loadJobs();
  assert.ok(jobs.length >= 2);
});
