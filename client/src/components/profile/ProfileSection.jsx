import { useState } from "react";
import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";
import { getAge, isProvided, localDateString } from "@/mocks/citizenProfile";

export const sectionStyle = {
  background: theme.surface, border: `1px solid ${theme.border}`,
  borderRadius: theme.radius.md, padding: theme.space.xl,
  display: "grid", gap: theme.space.lg, minWidth: 0,
};
export const fieldGrid = {
  display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(15rem, 100%), 1fr))",
  gap: theme.space.lg, minWidth: 0,
};
export const buttonStyle = {
  minHeight: theme.layout.tapTarget, padding: `${theme.space.sm} ${theme.space.lg}`,
  border: `1px solid ${theme.borderStrong}`, borderRadius: theme.radius.sm,
  color: theme.primaryText, background: theme.surface, font: "inherit",
  fontWeight: theme.weight.medium, cursor: "pointer",
};
const inputStyle = {
  minHeight: theme.layout.tapTarget, padding: theme.space.md, width: "100%",
  border: `1px solid ${theme.borderStrong}`, borderRadius: theme.radius.sm,
  color: theme.text, background: theme.surface, font: "inherit", minWidth: 0,
};
export function ProfileValue({ label, children }) {
  return <div style={{ minWidth: 0, display: "grid", gap: theme.space.xs }}>
    <dt style={{ fontSize: theme.size.sm, color: theme.textMuted }}>{label}</dt>
    <dd style={{ margin: 0, overflowWrap: "anywhere", fontWeight: theme.weight.medium }}>{children}</dd>
  </div>;
}

function displayValue(field, value, t, language) {
  if (!isProvided(value)) return t("citizenProfile.notProvided");
  if (field.type === "boolean") return t(value ? "citizenProfile.yes" : "citizenProfile.no");
  if (field.options) return t(`citizenProfile.options.${value}`, { defaultValue: value });
  if (field.type === "date") {
    const date = new Date(`${value}T00:00:00Z`);
    if (!Number.isNaN(date.getTime())) return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(date);
  }
  return String(value);
}

function ProfileField({ field, value, onChange, sectionId }) {
  const { t } = useTranslation();
  const id = `citizen-${sectionId}-${field.id}`;
  return <label htmlFor={id} style={{ display: "grid", gap: theme.space.sm, minWidth: 0 }}>
    <span style={{ fontWeight: theme.weight.medium, fontSize: theme.size.sm }}>{t(`citizenProfile.fields.${field.id}`)}</span>
    {field.options || field.type === "boolean" ? (
      <select id={id} style={inputStyle} value={value == null ? "" : String(value)} onChange={(e) => {
        const next = e.target.value;
        onChange(field.type === "boolean" ? (next === "" ? null : next === "true") : next);
      }}>
        <option value="">{t("citizenProfile.notProvided")}</option>
        {field.type === "boolean" ? <><option value="true">{t("citizenProfile.yes")}</option><option value="false">{t("citizenProfile.no")}</option></> : field.options.map((option) => <option key={option} value={option}>{t(`citizenProfile.options.${option}`)}</option>)}
      </select>
    ) : <input id={id} style={inputStyle} type={field.type} value={value ?? ""}
      max={field.type === "date" ? localDateString() : field.type === "number" ? 99 : undefined}
      min={field.type === "number" ? 0 : undefined} step={field.type === "number" ? 1 : undefined}
      maxLength={field.type === "text" ? 100 : undefined}
      onChange={(e) => onChange(field.type === "number" ? (e.target.value === "" ? null : e.target.valueAsNumber) : e.target.value)} />}
  </label>;
}

export default function ProfileSection({ section, profile, onSave }) {
  const { t, i18n } = useTranslation();
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);
  const titleId = `profile-${section.id}`;
  const age = getAge(profile.birthDate);

  async function submit(event) {
    event.preventDefault();
    if (section.id === "personal" && draft.birthDate && getAge(draft.birthDate) === null) {
      setError(true);
      return;
    }
    setSaving(true);
    setError(false);
    try {
      await onSave(draft);
      setDraft(null);
      setSaved(true);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  return <section aria-labelledby={titleId} style={sectionStyle}>
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: theme.space.md }}>
      <div style={{ display: "flex", alignItems: "center", gap: theme.space.md }}>
        <span style={{ background: theme.surfaceSunken, color: theme.primaryText, padding: theme.space.md, borderRadius: theme.radius.sm }}><Icon name={section.icon} size="1.4rem" /></span>
        <h2 id={titleId} style={{ margin: 0, fontSize: theme.size.xl, fontWeight: theme.weight.semibold }}>{t(`citizenProfile.sections.${section.id}`)}</h2>
      </div>
      {!draft && <button className="oz-btn" type="button" style={buttonStyle} onClick={() => {
        setDraft(Object.fromEntries(section.fields.map(({ id }) => [id, profile[id]])));
        setSaved(false); setError(false);
      }}>{t(section.fields.some(({ id }) => isProvided(profile[id])) ? "citizenProfile.edit" : "citizenProfile.add")}</button>}
    </div>
    {draft ? <form onSubmit={submit} style={{ display: "grid", gap: theme.space.lg }}>
      <div style={fieldGrid}>
        {section.fields.map((field) => <ProfileField key={field.id} field={field} sectionId={section.id} value={draft[field.id]} onChange={(value) => setDraft((current) => ({ ...current, [field.id]: value }))} />)}
      </div>
      {error && <p role="alert" style={{ margin: 0, color: theme.danger }}>{t("citizenProfile.saveError")}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.sm }}>
        <button type="submit" className="oz-btn" disabled={saving} style={{ ...buttonStyle, background: theme.primary, color: theme.onPrimary, borderColor: theme.primary }}>{t(saving ? "common.loading" : "citizenProfile.save")}</button>
        <button type="button" className="oz-btn" disabled={saving} style={buttonStyle} onClick={() => { setDraft(null); setError(false); }}>{t("citizenProfile.cancel")}</button>
      </div>
    </form> : <dl style={{ ...fieldGrid, margin: 0 }}>
      {section.fields.map((field) => <ProfileValue key={field.id} label={t(`citizenProfile.fields.${field.id}`)}>{displayValue(field, profile[field.id], t, i18n.language)}</ProfileValue>)}
      {section.id === "personal" && <ProfileValue label={t("citizenProfile.fields.age")}>{age === null ? t("citizenProfile.notProvided") : t("citizenProfile.ageValue", { age })}</ProfileValue>}
    </dl>}
    {saved && !draft && <p role="status" style={{ margin: 0, color: theme.success, fontSize: theme.size.sm }}>{t("citizenProfile.savedPreview")}</p>}
  </section>;
}
