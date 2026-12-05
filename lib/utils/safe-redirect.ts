export function safeRedirectPath(
  value: string | null | undefined,
  fallback = "/home",
): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
