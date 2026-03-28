import { NextResponse } from "next/server";
import { loadPlatformSummary } from "@/lib/services/comparison-service";

export async function GET() {
  const payload = await loadPlatformSummary();
  return NextResponse.json(payload);
}
