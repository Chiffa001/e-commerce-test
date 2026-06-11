import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { requestRefresh } = vi.hoisted(() => ({ requestRefresh: vi.fn() }));
vi.mock("../refresh-request", () => ({ requestRefresh }));

import { refreshTokens } from "../refresh-tokens";

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("refreshTokens (single-flight + кэш ротации)", () => {
  it("дедуплицирует параллельные вызовы с одним refresh-токеном", async () => {
    let resolve!: (t: { accessToken: string; refreshToken: string }) => void;
    requestRefresh.mockReturnValue(
      new Promise((r) => {
        resolve = r;
      }),
    );

    const p1 = refreshTokens("RT-dedup");
    const p2 = refreshTokens("RT-dedup");

    expect(requestRefresh).toHaveBeenCalledTimes(1);

    resolve({ accessToken: "AT", refreshToken: "RT2" });
    await expect(p1).resolves.toEqual({ accessToken: "AT", refreshToken: "RT2" });
    await expect(p2).resolves.toEqual({ accessToken: "AT", refreshToken: "RT2" });
  });

  it("работает независимо для разных refresh-токенов (изоляция сессий)", async () => {
    requestRefresh.mockImplementation(async (token: string) => ({
      accessToken: `A-${token}`,
      refreshToken: `R-${token}`,
    }));

    const [a, b] = await Promise.all([refreshTokens("S1"), refreshTokens("S2")]);

    expect(requestRefresh).toHaveBeenCalledTimes(2);
    expect(a).toEqual({ accessToken: "A-S1", refreshToken: "R-S1" });
    expect(b).toEqual({ accessToken: "A-S2", refreshToken: "R-S2" });
  });

  it("отставший вызов со старым (уже ротированным) токеном переиспользует новую пару, а не жжёт его повторно", async () => {
    requestRefresh.mockResolvedValue({ accessToken: "AT", refreshToken: "RT2" });

    const first = await refreshTokens("RT-reuse");
    const second = await refreshTokens("RT-reuse");

    expect(requestRefresh).toHaveBeenCalledTimes(1);
    expect(first).toEqual({ accessToken: "AT", refreshToken: "RT2" });
    expect(second).toEqual({ accessToken: "AT", refreshToken: "RT2" });
  });

  it("по истечении TTL ротации выполняет новое обновление для того же токена", async () => {
    vi.useFakeTimers();
    requestRefresh.mockResolvedValue({ accessToken: "AT", refreshToken: "RT2" });

    await refreshTokens("RT-ttl");
    vi.advanceTimersByTime(60_001);
    await refreshTokens("RT-ttl");

    expect(requestRefresh).toHaveBeenCalledTimes(2);
  });

  it("не кэширует неудачу: возвращает null и позволяет повторить", async () => {
    requestRefresh.mockResolvedValue(null);

    await expect(refreshTokens("RT-fail")).resolves.toBeNull();
    await expect(refreshTokens("RT-fail")).resolves.toBeNull();

    expect(requestRefresh).toHaveBeenCalledTimes(2);
  });
});
