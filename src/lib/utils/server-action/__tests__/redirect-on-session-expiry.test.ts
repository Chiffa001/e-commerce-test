import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));
vi.mock("@/lib/utils/session", () => ({
  clearSession: vi.fn(async () => {}),
}));

import { redirect } from "next/navigation";

import { ApiError, SessionExpiredError } from "@/lib/api/core/errors";
import { clearSession } from "@/lib/utils/session";

import { redirectOnSessionExpiry } from "../redirect-on-session-expiry";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("redirectOnSessionExpiry", () => {
  it("clears the session and redirects to /login on SessionExpiredError", async () => {
    await expect(redirectOnSessionExpiry(new SessionExpiredError())).rejects.toThrow(
      "NEXT_REDIRECT:/login",
    );
    expect(clearSession).toHaveBeenCalledOnce();
    expect(redirect).toHaveBeenCalledWith("/login");
  });

  it("does nothing for other errors", async () => {
    await expect(redirectOnSessionExpiry(new ApiError(500, "boom"))).resolves.toBeUndefined();
    expect(clearSession).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });
});
