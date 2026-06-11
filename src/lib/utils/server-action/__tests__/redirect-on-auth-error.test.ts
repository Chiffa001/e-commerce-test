import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import { redirect } from "next/navigation";

import { SessionExpiredError, TokenRefreshRequiredError } from "@/lib/api/core/errors";

import { redirectOnAuthError } from "../redirect-on-auth-error";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("redirectOnAuthError", () => {
  it("TokenRefreshRequiredError → /auth/refresh с next", () => {
    redirectOnAuthError(new TokenRefreshRequiredError(), "/dashboard");
    expect(redirect).toHaveBeenCalledWith("/auth/refresh?next=%2Fdashboard");
  });

  it("SessionExpiredError → /auth/refresh (там чистится сессия при мёртвом токене)", () => {
    redirectOnAuthError(new SessionExpiredError(), "/dashboard");
    expect(redirect).toHaveBeenCalledWith("/auth/refresh?next=%2Fdashboard");
  });

  it("прочая ошибка → без редиректа", () => {
    redirectOnAuthError(new Error("boom"));
    expect(redirect).not.toHaveBeenCalled();
  });
});
