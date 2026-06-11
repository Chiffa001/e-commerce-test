import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/core/errors";

import { toErrorMessage } from "../to-error-message";

describe("toErrorMessage", () => {
  it("returns the ApiError message", () => {
    expect(toErrorMessage(new ApiError(400, "Bad request"))).toBe("Bad request");
  });

  it("returns a generic Error message", () => {
    expect(toErrorMessage(new Error("boom"))).toBe("boom");
  });

  it("uses the default fallback for non-error values", () => {
    expect(toErrorMessage("nope")).toBe("Something went wrong.");
    expect(toErrorMessage(null)).toBe("Something went wrong.");
    expect(toErrorMessage({})).toBe("Something went wrong.");
  });

  it("uses a custom fallback", () => {
    expect(toErrorMessage(undefined, "Login failed.")).toBe("Login failed.");
  });

  it("falls back when an Error has an empty message", () => {
    expect(toErrorMessage(new Error(""), "fallback")).toBe("fallback");
  });
});
