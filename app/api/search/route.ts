import { NextRequest, NextResponse } from "next/server";
import { loadSearchComparison } from "@/lib/services/comparison-service";
import { SearchResultDepth } from "@/lib/types";

function normalizeDepth(value: string | null): SearchResultDepth {
  if (value === "3") {
    return 3;
  }

  if (value === "10") {
    return 10;
  }

  return 5;
}

export async function GET(request: NextRequest) {
  const searchTerm = request.nextUrl.searchParams.get("q") ?? "milk";
  const resultDepth = normalizeDepth(request.nextUrl.searchParams.get("depth"));
  const payload = await loadSearchComparison(searchTerm, resultDepth);
  return NextResponse.json(payload);
}