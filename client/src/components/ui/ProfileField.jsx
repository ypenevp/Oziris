import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/ui/Button";
import { theme } from "@/theme/theme";
import { controlStyle, mutedText } from "@/theme/ui";
import { formatFieldValue } from "@/utils/formatField";
import { ENUM_OPTIONS, parseFieldInput } from "@/utils/profileFields";

const row = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))", gap: theme.space.sm, alignItems: "center", borderBottom: `1px solid ${theme.border}`, padding: `${theme.space.md} 0` };

export default function ProfileField({ field, values, regions = [], saving, onSave }) {
  const { t, i18n } = useTranslation();
  const value = values[field.id];
  const kind = field.kind;
  const [draft, setDraft] = useState({ for: value, text: value ?? "" });
  const [error, setError] = useState(null);
  const text = draft.for === value ? draft.text : value ?? "";

  if (kind === "children") {
    return (
      <div style={row}>
        <span style={{ fontWeight: theme.weight.semibold }}>{t(`fields.${field.id}`)}</span>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: theme.space.md }}>
          <span>{formatFieldValue(field.id, value, t, i18n.language)}</span>
          <Button variant="secondary" size="sm" icon="pencil" to="/questions?fields=children">
            {t("profile.change")}
          </Button>
        </div>
      </div>
    );
  }

  const options =
    kind === "region"
      ? regions.map((r) => ({ value: r, label: r }))
      : kind === "boolean"
        ? [{ value: true, label: t("common.yes") }, { value: false, label: t("common.no") }]
        : (ENUM_OPTIONS[field.id] ?? []).map((v) => ({ value: v, label: t(`enums.${field.id}.${v}`) }));

  const commit = (next) => {
    const parsed = parseFieldInput(kind, next);
    if (parsed.error || (field.max != null && parsed.value > field.max)) {
      setError(t("profile.invalidValue"));
      return;
    }
    setError(null);
    if (parsed.value !== value) onSave(field.id, parsed.value);
  };

  const isSelect = ["enum", "boolean", "region"].includes(kind);

  return (
    <div style={row}>
      <label htmlFor={field.id} style={{ fontWeight: theme.weight.semibold }}>
        {t(`fields.${field.id}`)}
      </label>
      <div style={{ minWidth: 0 }}>
        {isSelect ? (
          <select
            id={field.id}
            disabled={saving}
            style={controlStyle}
            value={value == null ? "" : String(value)}
            onChange={(event) => {
              const chosen = options.find((option) => String(option.value) === event.target.value);
              commit(chosen?.value ?? null);
            }}
          >
            <option value="">{t("common.unknown")}</option>
            {options.map((option) => (
              <option key={String(option.value)} value={String(option.value)}>
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={field.id}
            type={kind === "anyDate" ? "date" : "text"}
            disabled={saving}
            style={controlStyle}
            inputMode={kind === "integer" ? "numeric" : kind === "money" ? "decimal" : undefined}
            value={text}
            aria-invalid={!!error}
            aria-describedby={error ? `${field.id}-error` : undefined}
            onChange={(event) => {
              setDraft({ for: value, text: event.target.value });
              setError(null);
              if (kind === "anyDate") commit(event.target.value);
            }}
            onBlur={() => kind !== "anyDate" && commit(text)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
        )}
        {error && (
          <p id={`${field.id}-error`} style={{ ...mutedText, color: theme.danger }} role="alert">
            {error}
          </p>
        )}
        {["monthlyIncome", "disabilityPercentage", "identityCardExpiryDate"].includes(field.id) && <p style={mutedText}>{t(`questions.hints.${field.id}`)}</p>}
      </div>
    </div>
  );
}
