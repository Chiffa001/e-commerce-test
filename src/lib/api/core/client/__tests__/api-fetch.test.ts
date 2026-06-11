import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getActiveTokens, persistTokens } = vi.hoisted(() => ({
  getActiveTokens: vi.fn(),
  persistTokens: vi.fn(),
}));
const { refreshTokens } = vi.hoisted(() => ({ refreshTokens: vi.fn() }));
const { canWriteCookies } = vi.hoisted(() => ({ canWriteCookies: vi.fn() }));

vi.mock("../request-tokens", () => ({ getActiveTokens, persistTokens }));
vi.mock("@/lib/api/core/refresh", () => ({ refreshTokens }));
vi.mock("@/lib/utils/session", () => ({ canWriteCookies }));

import { SessionExpiredError, TokenRefreshRequiredError } from "@/lib/api/core/errors";

import { apiFetch } from "../api-fetch";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function authOf(spy: ReturnType<typeof vi.spyOn>, i: number): string | null {
  const init = spy.mock.calls[i][1] as RequestInit;
  return new Headers(init.headers).get("authorization");
}

let fetchSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.clearAllMocks();
  canWriteCookies.mockResolvedValue(true);
  persistTokens.mockResolvedValue(undefined);
  fetchSpy = vi.spyOn(globalThis, "fetch");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("apiFetch", () => {
  it("пропускает auth при `auth: false` и возвращает разобранный JSON", async () => {
    fetchSpy.mockResolvedValue(jsonResponse(200, { token: "x" }));

    await expect(apiFetch("/auth/login", { auth: false })).resolves.toEqual({ token: "x" });
    expect(getActiveTokens).not.toHaveBeenCalled();
    expect(authOf(fetchSpy, 0)).toBeNull();
  });

  it("прикрепляет access token и возвращает данные при авторизации", async () => {
    getActiveTokens.mockResolvedValue({ accessToken: "AT", refreshToken: "RT" });
    fetchSpy.mockResolvedValue(jsonResponse(200, { id: 1 }));

    await expect(apiFetch("/auth/me")).resolves.toEqual({ id: 1 });
    expect(authOf(fetchSpy, 0)).toBe("Bearer AT");
    expect(refreshTokens).not.toHaveBeenCalled();
  });

  it("при 401 обновляет один раз, сохраняет и повторяет с новым access-токеном", async () => {
    getActiveTokens.mockResolvedValue({ accessToken: "OLD", refreshToken: "RT" });
    refreshTokens.mockResolvedValue({ accessToken: "NEW", refreshToken: "RT2" });
    fetchSpy
      .mockResolvedValueOnce(jsonResponse(401, { message: "expired" }))
      .mockResolvedValueOnce(jsonResponse(200, { id: 1 }));

    await expect(apiFetch("/auth/me")).resolves.toEqual({ id: 1 });

    expect(refreshTokens).toHaveBeenCalledTimes(1);
    expect(refreshTokens).toHaveBeenCalledWith("RT");
    expect(persistTokens).toHaveBeenCalledWith({ accessToken: "NEW", refreshToken: "RT2" });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(authOf(fetchSpy, 0)).toBe("Bearer OLD");
    expect(authOf(fetchSpy, 1)).toBe("Bearer NEW");
  });

  it("повторяет не более одного раза — снова 401 после обновления → SessionExpiredError", async () => {
    getActiveTokens.mockResolvedValue({ accessToken: "OLD", refreshToken: "RT" });
    refreshTokens.mockResolvedValue({ accessToken: "NEW", refreshToken: "RT2" });
    fetchSpy.mockResolvedValue(jsonResponse(401, { message: "nope" }));

    await expect(apiFetch("/auth/me")).rejects.toBeInstanceOf(SessionExpiredError);
    expect(refreshTokens).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("бросает TokenRefreshRequiredError и НЕ рефрешит, когда cookie нельзя записать (рендер)", async () => {
    getActiveTokens.mockResolvedValue({ accessToken: "OLD", refreshToken: "RT" });
    canWriteCookies.mockResolvedValue(false);
    fetchSpy.mockResolvedValueOnce(jsonResponse(401, {}));

    await expect(apiFetch("/auth/me")).rejects.toBeInstanceOf(TokenRefreshRequiredError);
    expect(refreshTokens).not.toHaveBeenCalled();
    expect(persistTokens).not.toHaveBeenCalled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("бросает SessionExpiredError при 401 без refresh-токена", async () => {
    getActiveTokens.mockResolvedValue({ accessToken: "AT", refreshToken: undefined });
    fetchSpy.mockResolvedValue(jsonResponse(401, {}));

    await expect(apiFetch("/auth/me")).rejects.toBeInstanceOf(SessionExpiredError);
    expect(refreshTokens).not.toHaveBeenCalled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("бросает SessionExpiredError, когда токенов нет вовсе", async () => {
    getActiveTokens.mockResolvedValue({});

    await expect(apiFetch("/auth/me")).rejects.toBeInstanceOf(SessionExpiredError);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("при неудачном обновлении (null) бросает SessionExpiredError и не повторяет", async () => {
    getActiveTokens.mockResolvedValue({ accessToken: "OLD", refreshToken: "RT" });
    refreshTokens.mockResolvedValue(null);
    fetchSpy.mockResolvedValueOnce(jsonResponse(401, {}));

    await expect(apiFetch("/auth/me")).rejects.toBeInstanceOf(SessionExpiredError);
    expect(persistTokens).not.toHaveBeenCalled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("бросает ApiError при не-401 ошибках", async () => {
    getActiveTokens.mockResolvedValue({ accessToken: "AT", refreshToken: "RT" });
    fetchSpy.mockResolvedValue(jsonResponse(500, { message: "boom" }));

    await expect(apiFetch("/auth/me")).rejects.toMatchObject({ name: "ApiError", status: 500 });
    expect(refreshTokens).not.toHaveBeenCalled();
  });
});
