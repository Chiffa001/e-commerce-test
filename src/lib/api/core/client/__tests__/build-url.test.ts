import { describe, expect, it } from "vitest";

import { API_BASE_URL } from "@/lib/api/core/config";

import { buildUrl } from "../build-url";

describe("buildUrl", () => {
  it("prefixes a relative path with the base URL", () => {
    expect(buildUrl("/auth/me")).toBe(`${API_BASE_URL}/auth/me`);
  });

  it("appends query params in order", () => {
    expect(buildUrl("/auth/products", { limit: 5, skip: 10 })).toBe(
      `${API_BASE_URL}/auth/products?limit=5&skip=10`,
    );
  });

  it("skips null and undefined query values, stringifies the rest", () => {
    expect(buildUrl("/x", { a: undefined, b: null, c: "v", n: 0, flag: true })).toBe(
      `${API_BASE_URL}/x?c=v&n=0&flag=true`,
    );
  });

  it("uses an absolute http(s) path as-is", () => {
    expect(buildUrl("https://other.example.com/y")).toBe("https://other.example.com/y");
  });
});
