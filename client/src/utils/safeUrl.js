const ALLOWED_HOSTS = /(^|\.)(government\.bg|egov\.bg|noi\.bg|nra\.bg|nssi\.bg|mvr\.bg|fsc\.bg|cik\.bg|nhif\.bg|mon\.bg|namrb\.org)$/;

export function isSafeExternalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_HOSTS.test(url.hostname);
  } catch {
    return false;
  }
}

export function safeInternalPath(value, fallback = "/") {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : fallback;
}
