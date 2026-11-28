import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import AuthHeading from "@/components/auth/AuthHeading";
import CodeInput from "@/components/auth/CodeInput";
import ErrorSummary from "@/components/auth/ErrorSummary";
import Notice from "@/components/auth/Notice";
import ResendCode from "@/components/auth/ResendCode";
import TextField from "@/components/auth/TextField";
import { formStyle } from "@/components/auth/fieldStyles";
import PrimaryButton from "@/components/PrimaryButton";
import { useResendCode, useVerifyEmail } from "@/hooks/useAuth";
import useCountdown from "@/hooks/useCountdown";
import { apiErrorMessage, retryAfterSeconds } from "@/utils/apiErrors";
import { codeError, emailError, RESEND_SECONDS, withoutEmpty } from "@/utils/validation";

export default function VerifyEmailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const verify = useVerifyEmail();
  const resend = useResendCode();

  const knownEmail = location.state?.email ?? "";
  const [email, setEmail] = useState(knownEmail);
  const [code, setCode] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [attempt, setAttempt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useCountdown(knownEmail ? RESEND_SECONDS : 0);

  const validate = (fields) => {
    const errors = withoutEmpty(fields);
    setFieldErrors(errors);
    setAttempt((n) => n + 1);
    return Object.keys(errors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    verify.reset();
    resend.reset();
    const trimmed = email.trim();
    if (!validate({ email: knownEmail ? null : emailError(trimmed), code: codeError(code) })) return;

    verify.mutate(
      { email: trimmed, code },
      { onSuccess: () => navigate("/welcome", { replace: true, state: { email: trimmed } }) }
    );
  };

  const onResend = () => {
    verify.reset();
    const trimmed = email.trim();
    if (!validate({ email: emailError(trimmed) })) return;

    resend.mutate(
      { email: trimmed },
      {
        onSuccess: () => {
          setCode("");
          setSecondsLeft(RESEND_SECONDS);
        },
        onError: (error) => {
          const seconds = retryAfterSeconds(error);
          if (error.status === 429 && seconds) setSecondsLeft(seconds);
        },
      }
    );
  };

  const wrongCode = verify.error?.status === 400;
  const codeErrorKey = fieldErrors.code ?? (wrongCode ? "auth.verify.invalidCode" : null);
  const summary = ["email", "code"].filter((id) => fieldErrors[id]).map((id) => ({ id, text: t(fieldErrors[id]) }));
  const otherError = (verify.error && !wrongCode && verify.error) || resend.error;

  return (
    <>
      <AuthHeading
        backTo="/register"
        backLabel={t("auth.verify.back")}
        icon="mail"
        title={t("auth.verify.title")}
        lead={
          knownEmail ? (
            <Trans i18nKey="auth.verify.lead" values={{ email: knownEmail }} components={{ b: <b /> }} />
          ) : (
            t("auth.verify.leadNoEmail")
          )
        }
      />

      <form noValidate onSubmit={onSubmit} style={formStyle}>
        <ErrorSummary items={summary} focusKey={summary.length ? attempt : 0} />
        {resend.isSuccess && <Notice variant="success">{t("auth.verify.resent")}</Notice>}
        {otherError && <Notice>{apiErrorMessage(otherError, t)}</Notice>}

        {!knownEmail && (
          <TextField
            id="email"
            label={t("auth.fields.email")}
            type="email"
            icon="mail"
            placeholder={t("auth.fields.emailPlaceholder")}
            autoComplete="email"
            value={email}
            onChange={setEmail}
            error={fieldErrors.email && t(fieldErrors.email)}
          />
        )}
        <CodeInput
          id="code"
          label={t("auth.fields.code")}
          value={code}
          onChange={setCode}
          autoFocus={Boolean(knownEmail)}
          error={codeErrorKey && t(codeErrorKey)}
        />

        <PrimaryButton loading={verify.isPending} loadingLabel={t("auth.verify.submitting")}>
          {t("auth.verify.submit")}
        </PrimaryButton>
      </form>

      <ResendCode secondsLeft={secondsLeft} pending={resend.isPending} onResend={onResend} />
    </>
  );
}
