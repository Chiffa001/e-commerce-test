import { describe, expect, it } from "vitest";

import { assertIntInRange, assertNonNegativeInt, assertPositiveInt } from "../validate";

describe("assertPositiveInt", () => {
  it("проходит для целых > 0", () => {
    expect(() => assertPositiveInt(1, "x")).not.toThrow();
    expect(() => assertPositiveInt(1000, "x")).not.toThrow();
  });
  it("бросает для 0, отрицательных, дробных и не-чисел", () => {
    for (const v of [0, -1, 1.5, NaN, Infinity, "5" as unknown as number]) {
      expect(() => assertPositiveInt(v, "x")).toThrow("Invalid x.");
    }
  });
});

describe("assertNonNegativeInt", () => {
  it("проходит для 0 и положительных целых", () => {
    expect(() => assertNonNegativeInt(0, "skip")).not.toThrow();
    expect(() => assertNonNegativeInt(10, "skip")).not.toThrow();
  });
  it("бросает для отрицательных и дробных", () => {
    expect(() => assertNonNegativeInt(-1, "skip")).toThrow("Invalid skip.");
    expect(() => assertNonNegativeInt(1.2, "skip")).toThrow("Invalid skip.");
  });
});

describe("assertIntInRange", () => {
  it("проходит в границах, бросает за ними", () => {
    expect(() => assertIntInRange(5, "q", 1, 10)).not.toThrow();
    expect(() => assertIntInRange(0, "q", 1, 10)).toThrow("Invalid q.");
    expect(() => assertIntInRange(11, "q", 1, 10)).toThrow("Invalid q.");
  });
});
