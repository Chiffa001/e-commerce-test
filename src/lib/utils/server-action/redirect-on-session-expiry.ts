import "server-only";

import { redirect } from "next/navigation";

import { isSessionExpiredError } from "@/lib/api/core/errors";
import { clearSession } from "@/lib/utils/session";

export async function redirectOnSessionExpiry(error: unknown): Promise<void> {
  if (isSessionExpiredError(error)) {
    await clearSession();
    redirect("/login");
  }
}
