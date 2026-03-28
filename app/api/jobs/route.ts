import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createJob, deleteJob, loadJobs, updateJob } from "@/lib/services/job-service";

const jobInputSchema = z.object({
  kind: z.enum(["search", "cart"]),
  target: z.string().min(1),
  nextRunAt: z.string().optional()
});

const updateSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["search", "cart"]).optional(),
  target: z.string().min(1).optional(),
  nextRunAt: z.string().optional()
});

const deleteSchema = z.object({
  id: z.string().min(1)
});

function normalizeDate(value?: string) {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString();
}

export async function GET() {
  const payload = await loadJobs();
  return NextResponse.json(payload);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = jobInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid job payload" }, { status: 400 });
  }

  const payload = await createJob({
    ...parsed.data,
    nextRunAt: normalizeDate(parsed.data.nextRunAt)
  });
  return NextResponse.json(payload);
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid job update" }, { status: 400 });
  }

  const payload = await updateJob(parsed.data.id, {
    kind: parsed.data.kind,
    target: parsed.data.target,
    nextRunAt: normalizeDate(parsed.data.nextRunAt)
  });
  return NextResponse.json(payload);
}

export async function DELETE(request: NextRequest) {
  const body = await request.json();
  const parsed = deleteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid job delete request" }, { status: 400 });
  }

  const payload = await deleteJob(parsed.data.id);
  return NextResponse.json(payload);
}