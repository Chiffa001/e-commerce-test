import { decodeJwt } from "jose";

export function isTokenExpired(token: string, skewSeconds = 10): boolean {
  let exp: number | undefined;
  try {
    exp = decodeJwt(token).exp;
  } catch {
    return true;
  }
  if (typeof exp !== "number") {
    return true;
  }
  return exp - skewSeconds <= Date.now() / 1000;
}
