import { describe, expect, it } from "vitest";

import { ApiError } from "../../api-error";
import { apiErrorFromResponse } from "../from-response";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiErrorFromResponse", () => {
  it("uses the backend message when present", async () => {
    const err = await apiErrorFromResponse(jsonResponse(401, { message: "invalid token" }));
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(401);
    expect(err.message).toBe("invalid token");
    expect(err.payload).toEqual({ message: "invalid token" });
  });

  it("falls back to a status-based message when there is no message field", async () => {
    const err = await apiErrorFromResponse(jsonResponse(500, { foo: "bar" }));
    expect(err.message).toBe("Request failed with status 500");
    expect(err.payload).toEqual({ foo: "bar" });
  });

  it("falls back when the body is not JSON", async () => {
    const err = await apiErrorFromResponse(new Response("<html>oops</html>", { status: 502 }));
    expect(err.message).toBe("Request failed with status 502");
  });

  it("ignores an empty message string", async () => {
    const err = await apiErrorFromResponse(jsonResponse(400, { message: "" }));
    expect(err.message).toBe("Request failed with status 400");
  });

  it("leaves the original response body readable (clones)", async () => {
    const res = jsonResponse(403, { message: "forbidden" });
    await apiErrorFromResponse(res);
    expect(res.bodyUsed).toBe(false);
    await expect(res.json()).resolves.toEqual({ message: "forbidden" });
  });
});
