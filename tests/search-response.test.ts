import test from "node:test";
import assert from "node:assert/strict";
import { getSearchComparison } from "@/lib/mock-data";

const depthCases = [3, 5, 10] as const;

test("grouped search response includes exact-match groups and raw platform results", () => {
  const payload = getSearchComparison("chili", 5);

  assert.equal(payload.searchTerm, "chili");
  assert.equal(payload.resultDepth, 5);
  assert.equal(payload.groupedRows.length, 2);
  assert.equal(payload.rows.length, 2);
  assert.ok(payload.rawResultsByPlatform.length > 0);
  assert.ok(payload.rawResultsByPlatform.length <= payload.supportedPlatforms.length);

  for (const group of payload.rawResultsByPlatform) {
    assert.equal(group.results.length, 5);
    assert.ok(group.results.some((result) => result.isExactMatch));
    assert.ok(group.results.some((result) => !result.isExactMatch));

    for (const result of group.results) {
      assert.ok(result.productId.length > 0);
      assert.ok(result.title.length > 0);
      assert.ok(result.productUrl.startsWith("https://"));
      assert.ok(result.imageUrl?.includes("placehold.co"));
      assert.ok(typeof result.listedPrice === "number");
      assert.ok(typeof result.salePrice === "number");
      assert.ok(typeof result.discountAmount === "number");
      assert.ok(typeof result.discountPercent === "number");
      assert.ok(typeof result.couponSavings === "number");
      assert.ok(typeof result.deliveryFee === "number");
      assert.ok(typeof result.etaMinutes === "number");
    }
  }
});

test("search result depth is respected and clamps to supported choices", () => {
  for (const depth of depthCases) {
    const payload = getSearchComparison("bread", depth);
    assert.equal(payload.resultDepth, depth);
    assert.ok(payload.rawResultsByPlatform.every((group) => group.results.length === depth));
  }
});

test("exact-match grouped rows only include exact variants", () => {
  const payload = getSearchComparison("bread", 10);

  for (const row of payload.groupedRows) {
    assert.equal(row.match.confidence, "high");
    assert.ok(row.offers.length > 0);
    assert.ok(row.offers.every((offer) => offer.title && offer.title.length > 0));
    assert.ok(row.offers.every((offer) => typeof offer.deliveryFee === "number"));
    assert.ok(row.offers.every((offer) => typeof offer.couponSavings === "number"));
    assert.ok(row.offers.every((offer) => offer.breakdown.some((item) => item.label === "Coupon")));
  }
});
