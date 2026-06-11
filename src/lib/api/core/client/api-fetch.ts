import "server-only";

import { SessionExpiredError, TokenRefreshRequiredError } from "@/lib/api/core/errors";
import { refreshTokens } from "@/lib/api/core/refresh";
import { canWriteCookies } from "@/lib/utils/session";

import { buildHeaders } from "./build-headers";
import { buildUrl, type Query } from "./build-url";
import { parse } from "./parse";
import { getActiveTokens, persistTokens } from "./request-tokens";

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  query?: Query;
  body?: unknown;
  auth?: boolean;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { query, body, auth = true, headers, cache: cacheMode, ...rest } = options;

  const url = buildUrl(path, query);
  const hasBody = body !== undefined;
  const serializedBody = hasBody ? JSON.stringify(body) : undefined;

  const doRequest = (token?: string): Promise<Response> =>
    fetch(url, {
      ...rest,
      headers: buildHeaders(headers, hasBody, token),
      body: serializedBody,
      cache: cacheMode ?? "no-store",
    });

  if (!auth) {
    return parse<T>(await doRequest());
  }

  const { accessToken, refreshToken } = await getActiveTokens();
  if (!accessToken && !refreshToken) {
    throw new SessionExpiredError("Not authenticated.");
  }

  let response = await doRequest(accessToken);

  if (response.status === 401) {
    if (!refreshToken) {
      throw new SessionExpiredError();
    }

    if (!(await canWriteCookies())) {
      throw new TokenRefreshRequiredError();
    }

    const fresh = await refreshTokens(refreshToken);
    if (!fresh) {
      throw new SessionExpiredError();
    }

    try {
      await persistTokens(fresh);
    } catch {
      throw new TokenRefreshRequiredError();
    }

    response = await doRequest(fresh.accessToken);
    if (response.status === 401) {
      throw new SessionExpiredError();
    }
  }

  return parse<T>(response);
}
