import { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = process.env.TEST_API_URL || "http://localhost:5000";

describe("E2E Testing — User Catalog & Cache Flow", () => {
  it("simulates browsing categories, products, and verifying X-Cache header", async () => {
    const catRes = await fetch(`${BASE_URL}/api/v1/categories`);
    assert.equal(catRes.status, 200);

    const prodRes1 = await fetch(`${BASE_URL}/api/v1/products?page=1&limit=4`);
    assert.equal(prodRes1.status, 200);

    const prodRes2 = await fetch(`${BASE_URL}/api/v1/products?page=1&limit=4`);
    assert.equal(prodRes2.status, 200);
    const cacheHeader = prodRes2.headers.get("x-cache");
    assert.ok(
      ["HIT", "MISS", "BYPASS"].includes(cacheHeader),
      `Expected X-Cache header, got: ${cacheHeader}`
    );
  });
});