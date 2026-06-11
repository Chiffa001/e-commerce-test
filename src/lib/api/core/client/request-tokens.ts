import "server-only";

import { cache } from "react";

import type { Tokens } from "@/lib/api/core/types";
import { getTokens, setTokens } from "@/lib/utils/session";

const requestTokens = cache((): { current?: Tokens } => ({}));

export async function getActiveTokens(): Promise<Partial<Tokens>> {
  const override = requestTokens().current;
  if (override) {
    return override;
  }
  return getTokens();
}

export async function persistTokens(tokens: Tokens): Promise<void> {
  requestTokens().current = tokens;
  await setTokens(tokens);
}
