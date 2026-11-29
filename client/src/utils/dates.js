import { INTL_LOCALES } from "@/i18n";

export function todayIso() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Sofia" }).format(new Date());
}

const toUtc = (iso) => new Date(`${iso}T00:00:00Z`);

export function formatDate(iso, lang, options = { day: "numeric", month: "long", year: "numeric" }) {
  if (!iso) return "";
  return new Intl.DateTimeFormat(INTL_LOCALES[lang] ?? "bg-BG", { ...options, timeZone: "UTC" }).format(toUtc(iso));
}

export function daysUntil(iso, today = todayIso()) {
  return Math.round((toUtc(iso) - toUtc(today)) / 86_400_000);
}

export function monthKey(iso) {
  return iso.slice(0, 7);
}

export function formatMonth(key, lang) {
  return formatDate(`${key}-01`, lang, { month: "long", year: "numeric" });
}

export function addDaysIso(iso, days) {
  const d = toUtc(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
