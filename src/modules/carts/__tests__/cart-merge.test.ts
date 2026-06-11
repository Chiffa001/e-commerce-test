import { describe, expect, it } from "vitest";

import { productsForQuantity } from "../cart-merge";
import type { Cart, CartProduct } from "../types";

const product = (id: number, quantity: number): CartProduct => ({
  id,
  title: `P${id}`,
  price: 10,
  quantity,
  total: 10 * quantity,
  discountPercentage: 0,
  thumbnail: "",
});

const cart = (products: CartProduct[]): Cart => ({
  id: 1,
  products,
  total: 0,
  discountedTotal: 0,
  userId: 7,
  totalProducts: products.length,
  totalQuantity: products.reduce((n, p) => n + p.quantity, 0),
});

describe("productsForQuantity", () => {
  it("задаёт qty указанному товару в полном составе", () => {
    const result = productsForQuantity(cart([product(162, 4), product(113, 3)]), 162, 2);
    expect(result).toEqual([
      { id: 162, quantity: 2 },
      { id: 113, quantity: 3 },
    ]);
  });

  it("отбрасывает позиции с qty < 1", () => {
    const result = productsForQuantity(cart([product(162, 4), product(113, 3)]), 162, 0);
    expect(result).toEqual([{ id: 113, quantity: 3 }]);
  });
});
