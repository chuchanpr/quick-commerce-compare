import { supportedPlatforms } from "@/lib/platforms";
import { ScraperAdapter, SearchContext, SearchResult } from "@/lib/scraping/base";
import { PlatformId } from "@/lib/types";

function placeholderPlatformId(name: string, experimental: boolean): PlatformId {
  if (name === "Amazon India") return "amazon";
  if (name === "Blinkit") return "blinkit";
  if (name === "Instamart") return "instamart";
  if (experimental) return "bbnow";
  return "zepto";
}

function buildPlaceholderSearch(
  platformName: string,
  context: SearchContext,
  isExperimental: boolean
): SearchResult[] {
  return [
    {
      match: {
        canonicalId: `${platformName}-${context.query}`.toLowerCase().replace(/\s+/g, "-"),
        query: context.query,
        title: `${context.query} on ${platformName}`,
        confidence: isExperimental ? "low" : "medium"
      },
      offers: [
        {
          platformId: placeholderPlatformId(platformName, isExperimental),
          platformName,
          productUrl: "https://example.com",
          listedPrice: 0,
          inStock: false,
          status: isExperimental ? "experimental" : "stale",
          scrapedAt: new Date().toISOString(),
          freshnessLabel: isExperimental ? "adapter scaffold only" : "selectors pending",
          breakdown: [{ label: "Placeholder", amount: 0 }]
        }
      ]
    }
  ];
}

export const scraperRegistry: ScraperAdapter[] = supportedPlatforms.map((platform) => ({
  id: platform.id,
  name: platform.name,
  status: platform.coverage === "stable" ? "stale" : "experimental",
  supportsCart: platform.supportsCartSync,
  async search(context) {
    return buildPlaceholderSearch(platform.name, context, platform.coverage === "experimental");
  }
}));
