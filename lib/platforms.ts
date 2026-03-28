import { PlatformDefinition } from "@/lib/types";

export const supportedPlatforms: PlatformDefinition[] = [
  {
    id: "zepto",
    name: "Zepto",
    coverage: "stable",
    supportsCartSync: true,
    notes: "Strong Bengaluru grocery coverage."
  },
  {
    id: "blinkit",
    name: "Blinkit",
    coverage: "stable",
    supportsCartSync: true,
    notes: "Supports fast grocery comparisons."
  },
  {
    id: "instamart",
    name: "Instamart",
    coverage: "stable",
    supportsCartSync: true,
    notes: "Swiggy Instamart integration planned for login-backed sessions."
  },
  {
    id: "amazon",
    name: "Amazon India",
    coverage: "stable",
    supportsCartSync: false,
    notes: "General Amazon India product search included."
  },
  {
    id: "bbnow",
    name: "BB Now",
    coverage: "experimental",
    supportsCartSync: true,
    notes: "Experimental adapter scaffolded."
  },
  {
    id: "flipkart-minutes",
    name: "Flipkart Minutes",
    coverage: "experimental",
    supportsCartSync: true,
    notes: "Selector stability may vary."
  },
  {
    id: "jiomart",
    name: "JioMart",
    coverage: "experimental",
    supportsCartSync: false,
    notes: "Useful fallback for grocery catalog comparison."
  },
  {
    id: "dunzo",
    name: "Dunzo",
    coverage: "experimental",
    supportsCartSync: false,
    notes: "Included as an experimental Bengaluru adapter."
  }
];
