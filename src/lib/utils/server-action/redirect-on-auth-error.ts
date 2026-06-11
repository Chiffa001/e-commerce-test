import "server-only";

import { redirect } from "next/navigation";

import { isSessionExpiredError, isTokenRefreshRequiredError } from "@/lib/api/core/errors";

export function redirectOnAuthError(error: unknown, next = "/dashboard"): void {
  if (isTokenRefreshRequiredError(error) || isSessionExpiredError(error)) {
    redirect(`/auth/refresh?next=${encodeURIComponent(next)}`);
  }
}
