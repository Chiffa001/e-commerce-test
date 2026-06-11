import { beforeEach, describe, expect, it, vi } from "vitest";

const { cookieStore } = vi.hoisted(() => ({
  cookieStore: { get: vi.fn(), set: vi.fn(), delete: vi.fn() },
}));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => cookieStore) }));

import {
  ACCESS_COOKIE_MAX_AGE,
  ACCESS_TOKEN_COOKIE,
  REFRESH_COOKIE_MAX_AGE,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/api/core/config";

import { canWriteCookies, clearSession, setTokens } from "../write";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("setTokens", () => {
  it("writes both cookies as httpOnly with the right max-age", async () => {
    await setTokens({ accessToken: "AT", refreshToken: "RT" });

    expect(cookieStore.set).toHaveBeenCalledWith(
      ACCESS_TOKEN_COOKIE,
      "AT",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/", maxAge: ACCESS_COOKIE_MAX_AGE }),
    );
    expect(cookieStore.set).toHaveBeenCalledWith(
      REFRESH_TOKEN_COOKIE,
      "RT",
      expect.objectContaining({ httpOnly: true, maxAge: REFRESH_COOKIE_MAX_AGE }),
    );
  });
});

describe("clearSession", () => {
  it("deletes both token cookies", async () => {
    await clearSession();
    expect(cookieStore.delete).toHaveBeenCalledWith(ACCESS_TOKEN_COOKIE);
    expect(cookieStore.delete).toHaveBeenCalledWith(REFRESH_TOKEN_COOKIE);
  });
});

describe("canWriteCookies", () => {
  it("returns true when a cookie mutation is allowed (action/route context)", async () => {
    cookieStore.delete.mockReturnValue(undefined);
    await expect(canWriteCookies()).resolves.toBe(true);
  });

  it("returns false when cookie writes throw (render context)", async () => {
    cookieStore.delete.mockImplementation(() => {
      throw new Error("Cookies can only be modified in a Server Action or Route Handler.");
    });
    await expect(canWriteCookies()).resolves.toBe(false);
  });
});
