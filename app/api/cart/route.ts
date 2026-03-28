import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { loadCartComparison } from "@/lib/services/comparison-service";

const bodySchema = z.object({
  lines: z.array(
    z.object({
      query: z.string().min(1),
      quantity: z.number().int().positive()
    })
  )
});

export async function GET() {
  const payload = await loadCartComparison();
  return NextResponse.json(payload);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid cart payload", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const payload = await loadCartComparison(parsed.data.lines);
  return NextResponse.json(payload);
}
