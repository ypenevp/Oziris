export function apiErrorMessage(error, t, byStatus = {}) {
  if (!error) return "";
  if (error.isNetworkError) return t("errors.network");
  if (byStatus[error.status]) return t(byStatus[error.status]);
  if (error.status === 429) {
    const seconds = retryAfterSeconds(error);
    return seconds ? t("errors.tooSoonSeconds", { count: seconds }) : t("errors.tooSoon");
  }
  if (error.status >= 500) return t("errors.server");
  return error.message || t("errors.generic");
}

export function retryAfterSeconds(error) {
  const match = error?.message?.match(/(\d+)\s*(?:seconds?|sec|s\b|секунд)/i);
  return match ? Number(match[1]) : null;
}

export function serverFieldErrors(error) {
  const fields = error?.status === 400 ? error.data?.fieldErrors : null;
  if (!fields || typeof fields !== "object") return {};
  return Object.fromEntries(Object.keys(fields).map((name) => [name, "validation.serverInvalid"]));
}
