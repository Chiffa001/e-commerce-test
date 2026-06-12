import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "@/lib/api/core/config";
import { refreshTokens } from "@/lib/api/core/refresh";
import { isTokenExpired } from "@/lib/utils/jwt";
import { clearTokenCookies, setTokenCookies } from "@/lib/utils/session/response";

const PUBLIC_PATHS = ["/login"];

export async function proxy(request: NextRequest): Promise<NextResponse> {
  if (request.headers.get("next-action")) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const hasSession = Boolean(refreshToken);

  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(hasSession ? "/dashboard" : "/login", request.url),
    );
  }

  const isPublic = PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (hasSession && isPublic) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (!hasSession && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (hasSession && !isPublic && (!accessToken || isTokenExpired(accessToken))) {
    const tokens = await refreshTokens(refreshToken!);

    if (!tokens) {
      const response = NextResponse.redirect(new URL("/login", request.url));
      clearTokenCookies(response);
      return response;
    }

    request.cookies.set(ACCESS_TOKEN_COOKIE, tokens.accessToken);
    request.cookies.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken);
    const response = NextResponse.next({ request: { headers: request.headers } });
    setTokenCookies(response, tokens);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|auth/|.*\\..*).*)"],
};
