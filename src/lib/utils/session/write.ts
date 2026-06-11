import "server-only";

import { cookies } from "next/headers";

import {
  ACCESS_COOKIE_MAX_AGE,
  ACCESS_TOKEN_COOKIE,
  BASE_COOKIE_OPTIONS,
  REFRESH_COOKIE_MAX_AGE,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/api/core/config";
import type { Tokens } from "@/lib/api/core/types";

export async function setTokens({ accessToken, refreshToken }: Tokens): Promise<void> {
  const store = await cookies();
  store.set(ACCESS_TOKEN_COOKIE, accessToken, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: ACCESS_COOKIE_MAX_AGE,
  });
  store.set(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_TOKEN_COOKIE);
  store.delete(REFRESH_TOKEN_COOKIE);
}

export async function canWriteCookies(): Promise<boolean> {
  try {
    (await cookies()).delete("__rt_probe");
    return true;
  } catch {
    return false;
  }
}
