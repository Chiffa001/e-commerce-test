export function buildHeaders(custom: HeadersInit | undefined, hasBody: boolean, token?: string): Headers {
  const headers = new Headers(custom);
  if (hasBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return headers;
}
