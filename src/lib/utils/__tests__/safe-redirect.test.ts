import { describe, expect, it } from "vitest";

import { safeInternalPath } from "../safe-redirect";

const ORIGIN = "https://app.example.com";

describe("safeInternalPath", () => {
  it("пропускает внутренний путь и сохраняет query/hash", () => {
    expect(safeInternalPath("/dashboard?tab=carts#top", ORIGIN)).toBe("/dashboard?tab=carts#top");
  });

  it.each([
    ["//evil.com"],
    ["/\\evil.com"],
    ["/\\\\evil.com"],
    ["https://evil.com"],
    ["http://evil.com/path"],
  ])("отклоняет внешний target %s → fallback", (next) => {
    expect(safeInternalPath(next, ORIGIN)).toBe("/dashboard");
  });

  it("использует fallback для null/пустой строки", () => {
    expect(safeInternalPath(null, ORIGIN)).toBe("/dashboard");
    expect(safeInternalPath("", ORIGIN)).toBe("/dashboard");
  });

  it("уважает кастомный fallback", () => {
    expect(safeInternalPath(null, ORIGIN, "/home")).toBe("/home");
  });

  it("оставляет внутренним путь с процент-кодированием (не резолвится в хост)", () => {
    expect(safeInternalPath("/%2f%2fevil.com", ORIGIN)).toBe("/%2f%2fevil.com");
  });
});
