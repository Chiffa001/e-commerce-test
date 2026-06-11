export function safeInternalPath(
  next: string | null,
  origin: string,
  fallback = "/dashboard",
): string {
  if (!next) {
    return fallback;
  }
  try {
    const resolved = new URL(next, origin);
    if (resolved.origin !== origin) {
      return fallback;
    }
    return resolved.pathname + resolved.search + resolved.hash;
  } catch {
    return fallback;
  }
}
