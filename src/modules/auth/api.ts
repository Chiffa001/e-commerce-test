import "server-only";

import { apiFetch } from "@/lib/api/core/client";
import { ACCESS_TOKEN_EXPIRES_IN_MINS } from "@/lib/api/core/config";

import type { LoginCredentials, LoginResponse } from "./types";

export function login(credentials: LoginCredentials): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    auth: false,
    body: {
      ...credentials,
      expiresInMins: ACCESS_TOKEN_EXPIRES_IN_MINS,
    },
  });
}
