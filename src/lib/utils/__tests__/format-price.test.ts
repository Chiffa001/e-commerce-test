import { describe, expect, it } from "vitest";

import { formatPrice } from "../format-price";

describe("formatPrice", () => {
  it("always shows two decimals", () => {
    expect(formatPrice(9)).toBe("$9.00");
    expect(formatPrice(9.5)).toBe("$9.50");
    expect(formatPrice(9.99)).toBe("$9.99");
  });

  it("rounds to two decimals", () => {
    expect(formatPrice(9.346)).toBe("$9.35");
    expect(formatPrice(9.344)).toBe("$9.34");
  });

  it("handles zero and negative values", () => {
    expect(formatPrice(0)).toBe("$0.00");
    expect(formatPrice(-3.2)).toBe("$-3.20");
  });

  it("formats large values", () => {
    expect(formatPrice(13037.88)).toBe("$13037.88");
  });
});
