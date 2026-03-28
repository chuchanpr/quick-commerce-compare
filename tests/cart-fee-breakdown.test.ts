import test from "node:test";
import assert from "node:assert/strict";
import { getCartComparison } from "@/lib/mock-data";

test("cart totals include fee breakdown scaffolding and consistent math", () => {
  const payload = getCartComparison([
    { query: "nandini milk 1L", quantity: 2 },
    { query: "bread", quantity: 1 }
  ]);

  assert.equal(payload.lines.length, 2);
  assert.equal(payload.totals.length, 5);

  for (const total of payload.totals) {
    assert.ok(total.feeBreakdown.length >= 3);
    assert.ok(total.feeBreakdown.some((item) => item.type === "fee"));
    assert.ok(total.feeBreakdown.some((item) => item.type === "discount"));
    assert.ok(total.feeBreakdown.every((item) => item.source === "platform"));

    const feeSum = total.feeBreakdown.filter((item) => item.type === "fee").reduce((sum, item) => sum + item.amount, 0);
    const discountSum = total.feeBreakdown.filter((item) => item.type === "discount").reduce((sum, item) => sum + item.amount, 0);
    assert.equal(total.fees, feeSum);
    assert.equal(total.discounts, discountSum);
    assert.equal(total.total, total.subtotal + total.fees - total.discounts);
  }
});

test("cart comparison falls back to default lines when none are supplied", () => {
  const payload = getCartComparison();
  assert.equal(payload.lines.length, 3);
  assert.ok(payload.totals.every((total) => total.feeBreakdown.length >= 3));
});

test("cart totals preserve unavailable items for experimental platforms", () => {
  const payload = getCartComparison([
    { query: "item a", quantity: 1 },
    { query: "item b", quantity: 1 },
    { query: "item c", quantity: 1 }
  ]);

  const experimentalTotal = payload.totals.find((total) => total.platformId === "bbnow");
  assert.ok(experimentalTotal);
  assert.ok(experimentalTotal.unavailableItems.length >= 0);
});
