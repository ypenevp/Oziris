import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import FieldError from "@/components/auth/FieldError";
import Notice from "@/components/auth/Notice";
import Button from "@/components/ui/Button";
import { useRegions } from "@/hooks/useCitizen";
import { theme } from "@/theme/theme";
import { controlStyle, mutedText } from "@/theme/ui";
import { todayIso } from "@/utils/dates";
import { parseFieldInput } from "@/utils/profileFields";
import { optionsFor } from "@/utils/questions";

const bigControl = { ...controlStyle, minHeight: "3.75rem", fontSize: theme.size.lg, padding: `0 ${theme.space.lg}` };

function Options({ question, value, onChange }) {
  const { t } = useTranslation();
  return (
    <div role="radiogroup" aria-labelledby="question-title" style={{ display: "grid", gap: theme.space.sm }}>
      {optionsFor(question, t).map((o) => {
        const checked = o.value === value;
        return (
          <label
            key={String(o.value)}
            className="oz-option"
            style={{
              display: "flex",
              alignItems: "center",
              gap: theme.space.lg,
              minHeight: "4rem",
              padding: `${theme.space.md} ${theme.space.xl}`,
              border: `${checked ? 3 : 1.5}px solid ${checked ? theme.primary : theme.borderStrong}`,
              borderRadius: theme.radius.sm,
              fontSize: theme.size.lg,
              fontWeight: checked ? theme.weight.semibold : theme.weight.regular,
              cursor: "pointer",
            }}
          >
            <input type="radio" name={question.id} checked={checked} onChange={() => onChange(o.value)} style={{ width: "1.5rem", height: "1.5rem", margin: 0, accentColor: theme.primary, flex: "none" }} />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

function Region({ value, onChange }) {
  const { t } = useTranslation();
  const regions = useRegions();
  return (
    <select id="answer" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : e.target.value)} aria-labelledby="question-title" style={bigControl}>
      <option value="">{regions.isPending ? t("common.loading") : t("questions.chooseRegion")}</option>
      {[...(regions.data ?? [])].sort((a, b) => a.localeCompare(b, "bg")).map((region) => (
        <option key={region} value={region}>
          {region}
        </option>
      ))}
    </select>
  );
}

const GRADES = Array.from({ length: 13 }, (_, i) => i);

function Children({ value, onChange }) {
  const { t } = useTranslation();
  const update = (index, patch) => onChange(value.map((child, i) => (i === index ? { ...child, ...patch } : child)));
  const label = { fontWeight: theme.weight.semibold };
  return (
    <div style={{ display: "grid", gap: theme.space.lg }}>
      {value.map((child, index) => (
        <fieldset key={index} style={{ margin: 0, display: "grid", gap: theme.space.md, padding: theme.space.lg, border: `1px solid ${theme.border}`, borderRadius: theme.radius.sm, minWidth: 0 }}>
          <legend style={{ padding: `0 ${theme.space.xs}`, fontWeight: theme.weight.semibold, fontSize: theme.size.lg }}>{t("questions.childTitle", { number: index + 1 })}</legend>
          <div style={{ display: "grid", gap: theme.space.xs }}>
            <label htmlFor={`child-${index}`} style={label}>
              {t("questions.childBirthDate")}
            </label>
            <input id={`child-${index}`} type="date" value={child.dateOfBirth ?? ""} max={todayIso()} min="1900-01-01" onChange={(e) => update(index, { dateOfBirth: e.target.value || null })} style={{ ...bigControl, maxWidth: "16rem" }} />
          </div>
          <div style={{ display: "grid", gap: theme.space.xs }}>
            <label htmlFor={`child-${index}-grade`} style={label}>
              {t("questions.childGrade")}
            </label>
            <select id={`child-${index}-grade`} value={child.schoolGrade ?? ""} onChange={(e) => update(index, { schoolGrade: e.target.value === "" ? null : Number(e.target.value) })} style={{ ...bigControl, maxWidth: "16rem" }}>
              <option value="">{t("questions.childGradeUnknown")}</option>
              {GRADES.map((grade) => (
                <option key={grade} value={grade}>
                  {grade === 0 ? t("questions.childGradePreschool") : t("questions.childGradeValue", { grade })}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "grid", gap: theme.space.xs }}>
            <label htmlFor={`child-${index}-disability`} style={label}>
              {t("questions.childDisability")}
            </label>
            <span id={`child-${index}-disability-hint`} style={{ ...mutedText, margin: 0 }}>
              {t("questions.childDisabilityHint")}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: theme.space.sm }}>
              <input
                id={`child-${index}-disability`}
                inputMode="numeric"
                autoComplete="off"
                aria-describedby={`child-${index}-disability-hint`}
                value={child.disabilityPercentage ?? ""}
                onChange={(e) => update(index, { disabilityPercentage: e.target.value === "" ? null : /^\d+$/.test(e.target.value) ? Number(e.target.value) : e.target.value })}
                style={{ ...bigControl, maxWidth: "8rem" }}
              />
              <span style={{ fontSize: theme.size.lg }}>%</span>
            </div>
          </div>
          <div>
            <Button variant="dangerQuiet" size="sm" icon="trash" onClick={() => onChange(value.filter((_, i) => i !== index))}>
              {t("questions.removeChild", { number: index + 1 })}
            </Button>
          </div>
        </fieldset>
      ))}
      <div>
        <Button variant="secondary" icon="plus" onClick={() => onChange([...value, { dateOfBirth: null, schoolGrade: null, disabilityPercentage: null }])}>
          {t("questions.addChild")}
        </Button>
      </div>
    </div>
  );
}

export default function QuestionStep({ question, value, index, total, onBack, onNext, onSkip, saving = false, error, extraAction, required = false }) {
  const { t } = useTranslation();
  const heading = useRef(null);
  const [draft, setDraft] = useState(value === null || value === undefined ? "" : String(value));
  const [choice, setChoice] = useState(question.kind === "children" ? value ?? [] : value ?? null);
  const [localError, setLocalError] = useState(null);
  const isText = ["integer", "money", "date", "anyDate"].includes(question.kind);
  const isDate = question.kind === "date" || question.kind === "anyDate";
  const hint = t(`questions.hints.${question.id}`, { defaultValue: "" });

  useEffect(() => heading.current?.focus(), []);

  const submit = (e) => {
    e.preventDefault();
    if (question.kind === "children") {
      if (choice.some((child) => !child.dateOfBirth || child.dateOfBirth > todayIso() || child.dateOfBirth < "1900-01-01")) return setLocalError(t("questions.childDateInvalid"));
      if (choice.some((child) => child.disabilityPercentage !== null && !(Number.isInteger(child.disabilityPercentage) && child.disabilityPercentage >= 0 && child.disabilityPercentage <= 100))) return setLocalError(t("questions.childDisabilityInvalid"));
      return onNext(choice);
    }
    if (!isText) {
      if (required && choice === null) return setLocalError(t("questions.chooseOne"));
      return onNext(choice);
    }
    if (isDate) {
      if (!draft) {
        if (required) return setLocalError(t("questions.dateRequired"));
        return onNext(null);
      }
      if (draft < "1900-01-01" || draft > "2100-12-31") return setLocalError(t("questions.dateInvalid"));
      if (question.kind === "date" && draft >= todayIso()) return setLocalError(t("questions.dateInvalid"));
      return onNext(draft);
    }
    const r = parseFieldInput(question.kind, draft);
    if (r.error) return setLocalError(t(r.error));
    if (question.max !== undefined && r.value !== null && r.value > question.max) return setLocalError(t("validation.max", { max: question.max }));
    return onNext(r.value);
  };

  const shownError = localError ?? error;

  return (
    <form noValidate onSubmit={submit} style={{ display: "grid", gap: theme.space.xl }}>
      <div style={{ display: "grid", gap: theme.space.sm }}>
        <p style={{ ...mutedText, fontSize: theme.size.md }}>{t("questions.progress", { index: index + 1, total })}</p>
        <div aria-hidden="true" style={{ height: "0.375rem", background: theme.surfaceSunken, borderRadius: theme.radius.pill, overflow: "hidden" }}>
          <div style={{ width: `${Math.round(((index + 1) / total) * 100)}%`, height: "100%", background: theme.primary }} />
        </div>
      </div>

      <div style={{ display: "grid", gap: theme.space.md }}>
        <h1 id="question-title" ref={heading} tabIndex={-1} style={{ margin: 0, fontSize: "clamp(1.9rem, 1.4rem + 1.8vw, 2.6rem)", fontWeight: theme.weight.semibold, lineHeight: 1.2, letterSpacing: "-0.01em", outline: "none" }}>
          {t(`questions.ask.${question.id}`)}
        </h1>
        {hint && <p style={{ margin: 0, fontSize: theme.size.md, color: theme.textMuted }}>{hint}</p>}
      </div>

      {question.kind === "boolean" || question.kind === "enum" ? (
        <Options question={question} value={choice} onChange={(v) => { setChoice(v); setLocalError(null); }} />
      ) : question.kind === "region" ? (
        <Region value={choice} onChange={(v) => { setChoice(v); setLocalError(null); }} />
      ) : question.kind === "children" ? (
        <Children value={choice} onChange={(v) => { setChoice(v); setLocalError(null); }} />
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: theme.space.md }}>
          <input
            id="answer"
            type={isDate ? "date" : "text"}
            inputMode={question.kind === "money" ? "decimal" : question.kind === "integer" ? "numeric" : undefined}
            autoComplete="off"
            value={draft}
            max={question.kind === "date" ? todayIso() : question.kind === "anyDate" ? "2100-12-31" : undefined}
            min={isDate ? "1900-01-01" : undefined}
            onChange={(e) => { setDraft(e.target.value); setLocalError(null); }}
            aria-labelledby="question-title"
            aria-invalid={shownError ? true : undefined}
            aria-describedby={shownError ? "answer-error" : undefined}
            style={{ ...bigControl, maxWidth: isDate ? "16rem" : "12rem", borderColor: shownError ? theme.danger : theme.borderStrong }}
          />
          {question.kind === "money" && <span style={{ fontSize: theme.size.lg }}>€</span>}
        </div>
      )}

      {["region", "boolean", "enum", "children"].includes(question.kind) ? (
        shownError && <Notice>{shownError}</Notice>
      ) : (
        <FieldError id="answer-error">{shownError}</FieldError>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.md, alignItems: "center", paddingTop: theme.space.sm }}>
        <Button type="submit" iconEnd="arrowRight" loading={saving}>
          {t("questions.continue")}
        </Button>
        {onBack && (
          <Button variant="quiet" icon="back" onClick={onBack} disabled={saving}>
            {t("common.back")}
          </Button>
        )}
        {!required && onSkip && (
          <Button variant="quiet" onClick={onSkip} disabled={saving}>
            {t("questions.skip")}
          </Button>
        )}
      </div>
      {extraAction}
    </form>
  );
}
