import { ApiError } from "../api-error";
import { SessionExpiredError } from "../session-expired-error";
import { TokenRefreshRequiredError } from "../token-refresh-required-error";

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isSessionExpiredError(error: unknown): error is SessionExpiredError {
  return error instanceof SessionExpiredError;
}

export function isTokenRefreshRequiredError(
  error: unknown,
): error is TokenRefreshRequiredError {
  return error instanceof TokenRefreshRequiredError;
}
