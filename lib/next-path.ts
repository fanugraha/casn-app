/** Path redirect internal yang aman (bukan URL eksternal / protocol-relative). */
export function safeNextPath(raw: unknown, fallback = "/dashboard"): string {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 512) {
    return fallback;
  }
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return fallback;
  }
  if (raw.startsWith("/login") || raw.startsWith("/daftar")) {
    return fallback;
  }
  return raw;
}
