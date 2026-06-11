export const API_BASE_URL = process.env.API_BASE_URL ?? "https://dummyjson.com";

export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

export const ACCESS_TOKEN_EXPIRES_IN_MINS = 30;

const MINUTE = 60;
const DAY = 24 * 60 * MINUTE;
export const ACCESS_COOKIE_MAX_AGE = 30 * MINUTE;
export const REFRESH_COOKIE_MAX_AGE = 7 * DAY;

export const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;
