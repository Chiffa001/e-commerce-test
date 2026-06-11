import { describe, expect, it } from "vitest";

import { isTokenExpired } from "../jwt";

const b64url = (obj: object) => Buffer.from(JSON.stringify(obj)).toString("base64url");
const makeToken = (payload: object) => `${b64url({ alg: "HS256" })}.${b64url(payload)}.sig`;
const nowSec = () => Math.floor(Date.now() / 1000);

describe("isTokenExpired", () => {
  it("is false for a token expiring comfortably in the future", () => {
    expect(isTokenExpired(makeToken({ exp: nowSec() + 3600 }))).toBe(false);
  });

  it("is true for a token whose exp is in the past", () => {
    expect(isTokenExpired(makeToken({ exp: nowSec() - 60 }))).toBe(true);
  });

  it("is true within the clock-skew margin", () => {
    expect(isTokenExpired(makeToken({ exp: nowSec() + 5 }))).toBe(true);
  });

  it("is true for a token without an exp claim", () => {
    expect(isTokenExpired(makeToken({ sub: "1" }))).toBe(true);
  });

  it("is true for a malformed token", () => {
    expect(isTokenExpired("not-a-jwt")).toBe(true);
    expect(isTokenExpired("")).toBe(true);
  });
});
