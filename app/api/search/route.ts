import { NextRequest, NextResponse } from "next/server";
import { loadSearchComparison } from "@/lib/services/comparison-service";

export async function GET(request: NextRequest) {
  const searchTerm = request.nextUrl.searchParams.get("q") ?? "milk";
  const payload = await loadSearchComparison(searchTerm);
  return NextResponse.json(payload);
}
