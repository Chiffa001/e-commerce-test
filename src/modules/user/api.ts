import "server-only";

import { apiFetch } from "@/lib/api/core/client";

import type { User } from "./types";

export function getMe(): Promise<User> {
  return apiFetch<User>("/auth/me");
}
