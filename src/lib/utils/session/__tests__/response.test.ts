import { describe, expect, it } from "vitest";
import { NextResponse } from "next/server";

import { clearTokenCookies, setTokenCookies } from "../response";

describe("token cookie helpers (на NextResponse)", () => {
  it("setTokenCookies ставит обе cookie с httpOnly", () => {
    const res = NextResponse.next();
    setTokenCookies(res, { accessToken: "AT", refreshToken: "RT" });

    expect(res.cookies.get("accessToken")?.value).toBe("AT");
    expect(res.cookies.get("refreshToken")?.value).toBe("RT");
    expect(res.cookies.get("accessToken")?.httpOnly).toBe(true);
  });

  it("clearTokenCookies удаляет обе cookie", () => {
    const res = NextResponse.next();
    setTokenCookies(res, { accessToken: "AT", refreshToken: "RT" });
    clearTokenCookies(res);

    expect(res.cookies.get("accessToken")?.value).toBe("");
    expect(res.cookies.get("refreshToken")?.value).toBe("");
  });
});
