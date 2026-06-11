import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { REFRESH_TOKEN_COOKIE } from "@/lib/api/core/config";
import { refreshTokens } from "@/lib/api/core/refresh";
import { safeInternalPath } from "@/lib/utils/safe-redirect";
import { clearTokenCookies, setTokenCookies } from "@/lib/utils/session/response";

function clearAndLogin(request: NextRequest): NextResponse {
  const response = NextResponse.redirect(new URL("/login", request.url));
  clearTokenCookies(response);
  return response;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const next = safeInternalPath(request.nextUrl.searchParams.get("next"), request.nextUrl.origin);
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!refreshToken) {
    return clearAndLogin(request);
  }

  const tokens = await refreshTokens(refreshToken);
  if (!tokens) {
    return clearAndLogin(request);
  }

  const response = NextResponse.redirect(new URL(next, request.url));
  setTokenCookies(response, tokens);
  return response;
}
