import { supportedPlatforms } from "@/lib/platforms";
import { getCartComparison, getSearchComparison } from "@/lib/mock-data";
import { writeCartCache, writeSearchCache } from "@/lib/storage";
import { CartLineInput, SearchResultDepth } from "@/lib/types";

export async function loadSearchComparison(searchTerm: string, resultDepth: SearchResultDepth = 5) {
  const generated = getSearchComparison(searchTerm, resultDepth);
  await writeSearchCache(generated);
  return generated;
}

export async function loadCartComparison(lines?: CartLineInput[]) {
  const generated = getCartComparison(lines);
  await writeCartCache(generated);
  return generated;
}

export async function loadPlatformSummary() {
  return supportedPlatforms;
}