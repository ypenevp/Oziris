import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import CheckboxField from "@/components/auth/CheckboxField";
import Notice from "@/components/auth/Notice";
import Icon from "@/components/Icon";
import Button from "@/components/ui/Button";
import QueryState from "@/components/ui/QueryState";
import QuestionStep from "@/components/wizard/QuestionStep";
import { useCitizenProfile, useCreateCitizenProfile, useUpdateCitizenProfile } from "@/hooks/useCitizen";
import { theme } from "@/theme/theme";
import { mutedText, readingPage } from "@/theme/ui";
import { apiErrorMessage, serverFieldErrors } from "@/utils/apiErrors";
import { formatFieldValue } from "@/utils/formatField";
import { EDITABLE_FIELDS, editableFromProfile } from "@/utils/profileFields";
import { askable, BASIC_QUESTIONS, PROFILE_QUESTIONS } from "@/utils/questions";

const wizardPage = { ...readingPage, maxWidth: "42rem", paddingTop: "3rem" };

function ConfirmBasics({ basics, index, total, onBack, onSaved }) {
  const { t, i18n } = useTranslation();
  const create = useCreateCitizenProfile();
  const heading = useRef(null);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => heading.current?.focus(), []);

  const submit = (e) => {
    e.preventDefault();
    if (!confirmed) return setError(t("questions.confirmRequired"));
    create.mutate(basics, { onSuccess: onSaved });
  };

  return (
    <form noValidate onSubmit={submit} style={{ display: "grid", gap: theme.space.xl }}>
      <p style={{ ...mutedText, fontSize: theme.size.md }}>{t("questions.progress", { index: index + 1, total })}</p>
      <h1 ref={heading} tabIndex={-1} style={{ margin: 0, fontSize: "clamp(1.9rem, 1.4rem + 1.8vw, 2.6rem)", fontWeight: theme.weight.semibold, lineHeight: 1.2, outline: "none" }}>
        {t("questions.confirmTitle")}
      </h1>
      <dl style={{ margin: 0 }}>
        {BASIC_QUESTIONS.map((q) => (
          <div key={q.id} style={{ display: "grid", gap: theme.space.xs, padding: `${theme.space.md} 0`, borderBottom: `1px solid ${theme.border}` }}>
            <dt style={mutedText}>{t(`fields.${q.id}`)}</dt>
            <dd style={{ margin: 0, fontSize: theme.size.lg, fontWeight: theme.weight.semibold }}>{formatFieldValue(q.id, basics[q.id], t, i18n.language)}</dd>
          </div>
        ))}
      </dl>
      <p style={{ margin: 0, display: "flex", gap: theme.space.sm, alignItems: "flex-start" }}>
        <Icon name="lockSmall" size="1.3em" style={{ marginTop: "0.1em" }} />
        {t("questions.lockedWarning")}
      </p>
      {create.isError && <Notice>{apiErrorMessage(create.error, t)}</Notice>}
      <CheckboxField id="confirmBasics" checked={confirmed} onChange={(v) => { setConfirmed(v); setError(null); }} error={error}>
        {t("questions.confirmCheckbox")}
      </CheckboxField>
      <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.md }}>
        <Button type="submit" icon="check" loading={create.isPending}>
          {t("questions.confirmSave")}
        </Button>
        <Button variant="quiet" icon="back" onClick={onBack} disabled={create.isPending}>
          {t("common.back")}
        </Button>
      </div>
    </form>
  );
}

function Wizard({ profile, onlyFields, all }) {
  const { t } = useTranslation();
  const [hadProfile] = useState(() => Boolean(profile));
  const navigate = useNavigate();
  const update = useUpdateCitizenProfile();
  const [basics, setBasics] = useState({ dateOfBirth: null, biologicalSex: null, citizenship: null });
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(false);

  const values = profile ? editableFromProfile(profile) : Object.fromEntries(EDITABLE_FIELDS.map((f) => [f, null]));
  const profileQuestions = askable(onlyFields ? PROFILE_QUESTIONS.filter((q) => onlyFields.includes(q.id)) : PROFILE_QUESTIONS, values);
  const flow = [
    ...(hadProfile ? [] : [...BASIC_QUESTIONS.map((q) => ({ kind: "basic", question: q })), { kind: "confirm" }]),
    ...profileQuestions.map((q) => ({ kind: "profile", question: q })),
  ];
  const lockedSteps = hadProfile ? 0 : BASIC_QUESTIONS.length + 1;
  const current = flow[step];

  useEffect(() => {
    if (finished) navigate("/", { replace: true, state: { notice: "questions.done" } });
  }, [finished, navigate]);

  const next = () => (step + 1 >= flow.length ? setFinished(true) : setStep(step + 1));
  const back = step > lockedSteps ? () => setStep(step - 1) : null;

  if (hadProfile && !onlyFields && !all && !finished) return <Navigate to="/" replace />;
  if (!current) return <Navigate to="/home" replace />;

  if (current.kind === "confirm") {
    return <ConfirmBasics basics={basics} index={step} total={flow.length} onBack={() => setStep(step - 1)} onSaved={next} />;
  }

  if (current.kind === "basic") {
    return (
      <QuestionStep
        key={current.question.id}
        question={current.question}
        value={basics[current.question.id]}
        index={step}
        total={flow.length}
        required
        onBack={step > 0 ? () => setStep(step - 1) : null}
        onNext={(v) => {
          setBasics((b) => ({ ...b, [current.question.id]: v }));
          next();
        }}
      />
    );
  }

  const field = current.question.id;
  const serverError = serverFieldErrors(update.error)[field];

  return (
    <QuestionStep
      key={field}
      question={current.question}
      value={values[field]}
      index={step}
      total={flow.length}
      saving={update.isPending}
      error={serverError ? t(serverError) : update.isError ? apiErrorMessage(update.error, t) : null}
      onBack={back}
      onSkip={() => {
        update.reset();
        next();
      }}
      onNext={(v) => {
        if (v === values[field]) return next();
        update.mutate({ ...values, [field]: v }, { onSuccess: next });
      }}
      extraAction={
        step + 1 < flow.length && (
          <div style={{ paddingTop: theme.space.md, borderTop: `1px solid ${theme.border}` }}>
            <Button variant="quiet" size="sm" icon="check" onClick={() => setFinished(true)} disabled={update.isPending}>
              {t("questions.finishNow")}
            </Button>
          </div>
        )
      }
    />
  );
}

export default function QuestionsPage() {
  const profile = useCitizenProfile();
  const [params] = useSearchParams();
  const requested = (params.get("fields") ?? "").split(",").filter((f) => EDITABLE_FIELDS.includes(f));
  const onlyFields = requested.length ? requested : null;

  if (profile.isPending || (profile.isError && profile.error.status !== 404)) {
    return (
      <div style={wizardPage}>
        <QueryState query={profile} />
      </div>
    );
  }
  return (
    <div style={wizardPage}>
      <Wizard profile={profile.data ?? null} onlyFields={onlyFields} all={params.has("all")} />
    </div>
  );
}
