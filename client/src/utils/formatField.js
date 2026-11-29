import { INTL_LOCALES } from "@/i18n";
import { FIELD_KIND, isKnown } from "@/utils/profileFields";
import { formatDate } from "@/utils/dates";

export function formatFieldValue(fieldId, value, t, lang) {
  if (!isKnown(value)) return t("common.unknown");
  if (fieldId === "children") return value.length ? t("profile.childrenCount", { count: value.length }) : t("profile.noChildren");
  if (fieldId === "dateOfBirth" || fieldId === "identityCardExpiryDate") return formatDate(value, lang);
  if (fieldId === "region") return value;
  if (["biologicalSex", "citizenship"].includes(fieldId)) return t(`enums.${fieldId}.${value}`);
  const kind = FIELD_KIND[fieldId]?.kind;
  if (kind === "boolean") return t(value ? "common.yes" : "common.no");
  if (kind === "enum") return t(`enums.${fieldId}.${value}`);
  if (kind === "money") return new Intl.NumberFormat(INTL_LOCALES[lang] ?? "bg-BG", { style: "currency", currency: "EUR" }).format(value);
  if (fieldId === "disabilityPercentage") return `${value}%`;
  return String(value);
}
