import { beforeEach, describe, expect, it, vi } from "vitest";

const { cookieStore } = vi.hoisted(() => ({
  cookieStore: { get: vi.fn(), set: vi.fn(), delete: vi.fn() },
}));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => cookieStore) }));

import { getAccessToken, getRefreshToken, getTokens, hasSession } from "../read";

function stubCookies(values: Record<string, string>) {
  cookieStore.get.mockImplementation((name: string) =>
    name in values ? { value: values[name] } : undefined,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  cookieStore.get.mockReturnValue(undefined);
});

describe("getTokens", () => {
  it("returns both tokens when present", async () => {
    stubCookies({ accessToken: "AT", refreshToken: "RT" });
    expect(await getTokens()).toEqual({ accessToken: "AT", refreshToken: "RT" });
  });

  it("returns undefined for missing cookies", async () => {
    expect(await getTokens()).toEqual({ accessToken: undefined, refreshToken: undefined });
  });
});

describe("getAccessToken / getRefreshToken", () => {
  it("read their respective cookies", async () => {
    stubCookies({ accessToken: "AT", refreshToken: "RT" });
    expect(await getAccessToken()).toBe("AT");
    expect(await getRefreshToken()).toBe("RT");
  });
});

describe("hasSession", () => {
  it("is true when a refresh token is present", async () => {
    stubCookies({ refreshToken: "RT" });
    expect(await hasSession()).toBe(true);
  });

  it("is false without a refresh token (even with an access token)", async () => {
    stubCookies({ accessToken: "AT" });
    expect(await hasSession()).toBe(false);
  });
});
