import { supportedPlatforms } from "@/lib/platforms";
import { getCartComparison, getSearchComparison } from "@/lib/mock-data";
import { writeCartCache, writeSearchCache } from "@/lib/storage";
import { CartLineInput } from "@/lib/types";

export async function loadSearchComparison(searchTerm: string) {
  const generated = getSearchComparison(searchTerm);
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