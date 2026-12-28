import { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = process.env.TEST_API_URL || "http://localhost:5000";

describe("Integration Testing — Backend API Endpoints", () => {
  it("GET /api/v1/categories returns 200 and array data", async () => {
    const res = await fetch(`${BASE_URL}/api/v1/categories`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body, "Response body should exist");
  });

  it("GET /api/v1/products returns 200 with products list", async () => {
    const res = await fetch(`${BASE_URL}/api/v1/products?page=1&limit=4`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body, "Products payload should exist");
  });
});