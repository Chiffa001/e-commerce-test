import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { refreshTokens } = vi.hoisted(() => ({ refreshTokens: vi.fn() }));
vi.mock("@/lib/api/core/refresh", () => ({ refreshTokens }));

import { GET } from "../../app/auth/refresh/route";

function request(url: string, cookies: Record<string, string>): NextRequest {
  const cookie = Object.entries(cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
  return new NextRequest(`http://localhost${url}`, cookie ? { headers: { cookie } } : undefined);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /auth/refresh", () => {
  it("обновляет токены, ставит Set-Cookie и редиректит на next", async () => {
    refreshTokens.mockResolvedValue({ accessToken: "NEW", refreshToken: "RT2" });

    const res = await GET(request("/auth/refresh?next=/dashboard", { refreshToken: "RT" }));

    expect(res.headers.get("location")).toContain("/dashboard");
    expect(res.cookies.get("accessToken")?.value).toBe("NEW");
    expect(res.cookies.get("refreshToken")?.value).toBe("RT2");
  });

  it("чистит cookie и ведёт на /login без refresh-токена", async () => {
    const res = await GET(request("/auth/refresh?next=/dashboard", {}));

    expect(refreshTokens).not.toHaveBeenCalled();
    expect(res.headers.get("location")).toContain("/login");
    expect(res.cookies.get("refreshToken")?.value).toBe("");
  });

  it("чистит cookie и ведёт на /login при неудачном refresh", async () => {
    refreshTokens.mockResolvedValue(null);

    const res = await GET(request("/auth/refresh?next=/dashboard", { refreshToken: "RT" }));

    expect(res.headers.get("location")).toContain("/login");
    expect(res.cookies.get("accessToken")?.value).toBe("");
  });

  it.each([
    ["//evil.com"],
    ["/\\evil.com"],
    ["/\\\\evil.com"],
    ["https://evil.com"],
    ["http://evil.com/path"],
  ])("игнорирует внешний next (open-redirect): %s", async (next) => {
    refreshTokens.mockResolvedValue({ accessToken: "NEW", refreshToken: "RT2" });

    const res = await GET(
      request(`/auth/refresh?next=${encodeURIComponent(next)}`, { refreshToken: "RT" }),
    );

    const location = new URL(res.headers.get("location")!);
    expect(location.host).toBe("localhost");
    expect(location.pathname).toBe("/dashboard");
  });

  it("пропускает внутренний next и сохраняет query/hash", async () => {
    refreshTokens.mockResolvedValue({ accessToken: "NEW", refreshToken: "RT2" });

    const res = await GET(
      request(`/auth/refresh?next=${encodeURIComponent("/dashboard?tab=carts#top")}`, {
        refreshToken: "RT",
      }),
    );

    const location = new URL(res.headers.get("location")!);
    expect(location.host).toBe("localhost");
    expect(location.pathname).toBe("/dashboard");
    expect(location.search).toBe("?tab=carts");
    expect(location.hash).toBe("#top");
  });

  it("использует /dashboard, когда next отсутствует", async () => {
    refreshTokens.mockResolvedValue({ accessToken: "NEW", refreshToken: "RT2" });

    const res = await GET(request("/auth/refresh", { refreshToken: "RT" }));

    expect(new URL(res.headers.get("location")!).pathname).toBe("/dashboard");
  });
});
