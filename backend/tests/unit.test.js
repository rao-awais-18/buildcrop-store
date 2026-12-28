import { describe, it } from "node:test";
import assert from "node:assert/strict";

const calculateOrderTotal = (items, deliveryFee = 500) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const finalFee = subtotal >= 100000 ? 0 : deliveryFee;
  return { subtotal, deliveryFee: finalFee, total: subtotal + finalFee };
};

describe("Unit Testing — Order Calculation Logic", () => {
  it("applies delivery fee for orders below Rs. 100,000", () => {
    const result = calculateOrderTotal([{ price: 2500, qty: 2 }]);
    assert.equal(result.subtotal, 5000);
    assert.equal(result.deliveryFee, 500);
    assert.equal(result.total, 5500);
  });

  it("waives delivery fee for orders >= Rs. 100,000", () => {
    const result = calculateOrderTotal([{ price: 50000, qty: 2 }]);
    assert.equal(result.subtotal, 100000);
    assert.equal(result.deliveryFee, 0);
    assert.equal(result.total, 100000);
  });
});