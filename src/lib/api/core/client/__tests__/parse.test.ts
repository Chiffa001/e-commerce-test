import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/core/errors";

import { parse } from "../parse";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("parse", () => {
  it("returns parsed JSON for OK responses", async () => {
    await expect(parse(jsonResponse(200, { a: 1 }))).resolves.toEqual({ a: 1 });
  });

  it("throws an ApiError carrying status and message for non-OK responses", async () => {
    await expect(parse(jsonResponse(403, { message: "forbidden" }))).rejects.toMatchObject({
      name: "ApiError",
      status: 403,
      message: "forbidden",
    });
  });

  it("throws an ApiError instance", async () => {
    await expect(parse(jsonResponse(500, {}))).rejects.toBeInstanceOf(ApiError);
  });
});
