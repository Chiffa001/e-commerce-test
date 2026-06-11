import { ACCESS_TOKEN_EXPIRES_IN_MINS, API_BASE_URL } from "@/lib/api/core/config";
import type { Tokens } from "@/lib/api/core/types";

export async function requestRefresh(refreshToken: string): Promise<Tokens | null> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken, expiresInMins: ACCESS_TOKEN_EXPIRES_IN_MINS }),
      cache: "no-store",
    });
  } catch {
    return null;
  }

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as Tokens;
  return { accessToken: data.accessToken, refreshToken: data.refreshToken };
}
