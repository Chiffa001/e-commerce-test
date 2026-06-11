import type { NextResponse } from "next/server";

import {
  ACCESS_COOKIE_MAX_AGE,
  ACCESS_TOKEN_COOKIE,
  BASE_COOKIE_OPTIONS,
  REFRESH_COOKIE_MAX_AGE,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/api/core/config";
import type { Tokens } from "@/lib/api/core/types";

export function setTokenCookies(response: NextResponse, { accessToken, refreshToken }: Tokens): void {
  response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: ACCESS_COOKIE_MAX_AGE,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });
}

export function clearTokenCookies(response: NextResponse): void {
  response.cookies.delete(ACCESS_TOKEN_COOKIE);
  response.cookies.delete(REFRESH_TOKEN_COOKIE);
}
