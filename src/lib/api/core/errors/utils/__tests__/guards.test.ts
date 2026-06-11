import { describe, expect, it } from "vitest";

import { ApiError } from "../../api-error";
import { SessionExpiredError } from "../../session-expired-error";
import { isApiError, isSessionExpiredError } from "../guards";

describe("isApiError", () => {
  it("matches only ApiError instances", () => {
    expect(isApiError(new ApiError(500, "x"))).toBe(true);
    expect(isApiError(new SessionExpiredError())).toBe(false);
    expect(isApiError(new Error("x"))).toBe(false);
    expect(isApiError("nope")).toBe(false);
    expect(isApiError(null)).toBe(false);
  });
});

describe("isSessionExpiredError", () => {
  it("matches only SessionExpiredError instances", () => {
    expect(isSessionExpiredError(new SessionExpiredError())).toBe(true);
    expect(isSessionExpiredError(new ApiError(401, "x"))).toBe(false);
    expect(isSessionExpiredError(undefined)).toBe(false);
  });
});
