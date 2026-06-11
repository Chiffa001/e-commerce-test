import { describe, expect, it } from "vitest";

import { ApiError } from "../api-error";

describe("ApiError", () => {
  it("stores status, message and payload", () => {
    const err = new ApiError(404, "Not found", { message: "Not found" });
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe("ApiError");
    expect(err.status).toBe(404);
    expect(err.message).toBe("Not found");
    expect(err.payload).toEqual({ message: "Not found" });
  });

  it("isUnauthorized is true only for 401", () => {
    expect(new ApiError(401, "x").isUnauthorized).toBe(true);
    expect(new ApiError(403, "x").isUnauthorized).toBe(false);
    expect(new ApiError(500, "x").isUnauthorized).toBe(false);
  });
});
