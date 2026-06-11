import { describe, expect, it } from "vitest";

import { buildHeaders } from "../build-headers";

describe("buildHeaders", () => {
  it("adds nothing for a bodyless, unauthenticated request", () => {
    const h = buildHeaders(undefined, false);
    expect(h.get("content-type")).toBeNull();
    expect(h.get("authorization")).toBeNull();
  });

  it("sets JSON content-type when there is a body", () => {
    expect(buildHeaders(undefined, true).get("content-type")).toBe("application/json");
  });

  it("sets the bearer Authorization header when a token is given", () => {
    expect(buildHeaders(undefined, false, "AT").get("authorization")).toBe("Bearer AT");
  });

  it("does not overwrite a caller-provided content-type", () => {
    const h = buildHeaders({ "Content-Type": "text/plain" }, true);
    expect(h.get("content-type")).toBe("text/plain");
  });

  it("preserves custom headers", () => {
    const h = buildHeaders({ "X-Custom": "1" }, false, "T");
    expect(h.get("x-custom")).toBe("1");
    expect(h.get("authorization")).toBe("Bearer T");
  });
});
