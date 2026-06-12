import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requestRefresh } = vi.hoisted(() => ({ requestRefresh: vi.fn() }));
vi.mock("@/lib/api/core/refresh/refresh-request", () => ({ requestRefresh }));

import { proxy } from "../../proxy";

const b64url = (obj: object) => Buffer.from(JSON.stringify(obj)).toString("base64url");
const makeToken = (exp: number) => `${b64url({ alg: "HS256" })}.${b64url({ exp })}.sig`;
const past = () => Math.floor(Date.now() / 1000) - 60;
const future = () => Math.floor(Date.now() / 1000) + 3600;

function request(path: string, cookies: Record<string, string>): NextRequest {
  const cookie = Object.entries(cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
  return new NextRequest(`http://localhost${path}`, cookie ? { headers: { cookie } } : undefined);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("proxy: проактивный refresh", () => {
  it("обновляет ровно один раз для параллельных запросов (single-flight)", async () => {
    requestRefresh.mockResolvedValue({ accessToken: "NEW", refreshToken: "RT2" });
    const run = () =>
      proxy(request("/dashboard", { accessToken: makeToken(past()), refreshToken: "RT-single" }));

    await Promise.all([run(), run()]);

    expect(requestRefresh).toHaveBeenCalledTimes(1);
  });

  it("ставит Set-Cookie с ротированной парой и пробрасывает свежий токен downstream", async () => {
    requestRefresh.mockResolvedValue({ accessToken: "NEW", refreshToken: "RT2" });
    const req = request("/dashboard", { accessToken: makeToken(past()), refreshToken: "RT-cookie" });

    const res = await proxy(req);

    expect(res.cookies.get("accessToken")?.value).toBe("NEW");
    expect(res.cookies.get("refreshToken")?.value).toBe("RT2");
    expect(res.headers.get("location")).toBeNull();
    expect(req.cookies.get("accessToken")?.value).toBe("NEW");
  });

  it("чистит cookie и ведёт на /login при неудачном refresh", async () => {
    requestRefresh.mockResolvedValue(null);

    const res = await proxy(
      request("/dashboard", { accessToken: makeToken(past()), refreshToken: "RT-fail" }),
    );

    expect(res.headers.get("location")).toContain("/login");
    expect(res.cookies.get("accessToken")?.value).toBe("");
    expect(res.cookies.get("refreshToken")?.value).toBe("");
  });

  it("не обновляет, если access-токен ещё валиден", async () => {
    const res = await proxy(
      request("/dashboard", { accessToken: makeToken(future()), refreshToken: "RT" }),
    );

    expect(requestRefresh).not.toHaveBeenCalled();
    expect(res.cookies.getAll()).toHaveLength(0);
  });

  it("уводит анонимного пользователя с защищённого маршрута на /login", async () => {
    const res = await proxy(request("/dashboard", {}));

    expect(res.headers.get("location")).toContain("/login");
    expect(requestRefresh).not.toHaveBeenCalled();
  });

  it("deny-by-default: аноним на произвольном (не /dashboard) защищённом пути → /login", async () => {
    const res = await proxy(request("/account/orders", {}));

    expect(res.headers.get("location")).toContain("/login");
    expect(requestRefresh).not.toHaveBeenCalled();
  });

  it("уводит залогиненного пользователя со страницы входа на /dashboard", async () => {
    const res = await proxy(request("/login", { refreshToken: "RT" }));

    expect(res.headers.get("location")).toContain("/dashboard");
    expect(requestRefresh).not.toHaveBeenCalled();
  });

  it("пропускает Server Action (next-action) без редиректа, даже без сессии", async () => {
    const req = new NextRequest("http://localhost/dashboard", {
      method: "POST",
      headers: { "next-action": "abc123" },
    });

    const res = await proxy(req);

    expect(res.headers.get("location")).toBeNull();
    expect(requestRefresh).not.toHaveBeenCalled();
  });
});
