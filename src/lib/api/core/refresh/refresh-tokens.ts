import type { Tokens } from "@/lib/api/core/types";

import { requestRefresh } from "./refresh-request";

const ROTATION_TTL_MS = 60_000;

const inFlight = new Map<string, Promise<Tokens | null>>();
const recentlyRotated = new Map<string, { tokens: Tokens; at: number }>();

function pruneExpired(now: number): void {
  for (const [token, entry] of recentlyRotated) {
    if (now - entry.at >= ROTATION_TTL_MS) {
      recentlyRotated.delete(token);
    }
  }
}

export function refreshTokens(currentRefreshToken: string): Promise<Tokens | null> {
  pruneExpired(Date.now());

  const existing = inFlight.get(currentRefreshToken);
  if (existing) {
    return existing;
  }

  const rotated = recentlyRotated.get(currentRefreshToken);
  if (rotated) {
    return Promise.resolve(rotated.tokens);
  }

  const promise = requestRefresh(currentRefreshToken)
    .then((tokens) => {
      if (tokens) {
        recentlyRotated.set(currentRefreshToken, { tokens, at: Date.now() });
      }
      return tokens;
    })
    .finally(() => {
      inFlight.delete(currentRefreshToken);
    });

  inFlight.set(currentRefreshToken, promise);
  return promise;
}
