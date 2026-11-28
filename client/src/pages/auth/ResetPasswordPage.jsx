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
import { useForgotPassword, useResetPassword } from "@/hooks/useAuth";
import useCountdown from "@/hooks/useCountdown";
import { apiErrorMessage, retryAfterSeconds, serverFieldErrors } from "@/utils/apiErrors";
import {
  codeError,
  confirmPasswordError,
  emailError,
  newPasswordError,
  PASSWORD_MAX,
  PASSWORD_MIN,
  RESEND_SECONDS,
  withoutEmpty,
} from "@/utils/validation";

const ORDER = ["email", "code", "newPassword", "confirmPassword"];

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const reset = useResetPassword();
  const resend = useForgotPassword();

  const knownEmail = location.state?.email ?? "";
  const [email, setEmail] = useState(knownEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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
    reset.reset();
    resend.reset();
    const trimmed = email.trim();
    const valid = validate({
      email: knownEmail ? null : emailError(trimmed),
      code: codeError(code),
      newPassword: newPasswordError(newPassword),
      confirmPassword: confirmPasswordError(newPassword, confirmPassword),
    });
    if (!valid) return;

    reset.mutate(
      { email: trimmed, code, newPassword, confirmPassword },
      {
        onSuccess: () =>
          navigate("/login", { replace: true, state: { email: trimmed, notice: "auth.login.passwordChanged" } }),
      }
    );
  };

  const onResend = () => {
    reset.reset();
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

  const server = serverFieldErrors(reset.error);
  const wrongCode = reset.error?.status === 400 && !Object.keys(server).length;
  const shown = { ...server, ...(wrongCode && { code: "auth.verify.invalidCode" }), ...fieldErrors };
  const summary = ORDER.filter((id) => fieldErrors[id]).map((id) => ({ id, text: t(fieldErrors[id]) }));
  const errorText = (name) => shown[name] && t(shown[name]);
  const otherError = (reset.error && reset.error.status !== 400 && reset.error) || resend.error;

  return (
    <>
      <AuthHeading
        backTo="/forgot-password"
        backState={{ email: email.trim() }}
        backLabel={t("auth.reset.back")}
        title={t("auth.reset.title")}
        lead={
          knownEmail ? (
            <Trans i18nKey="auth.reset.lead" values={{ email: knownEmail }} components={{ b: <b /> }} />
          ) : (
            t("auth.reset.leadNoEmail")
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
            error={errorText("email")}
          />
        )}
        <CodeInput id="code" label={t("auth.fields.code")} value={code} onChange={setCode} error={errorText("code")} />
        <TextField
          id="newPassword"
          label={t("auth.fields.newPassword")}
          type="password"
          icon="lock"
          hint={t("auth.fields.passwordHint", { min: PASSWORD_MIN, max: PASSWORD_MAX })}
          autoComplete="new-password"
          value={newPassword}
          onChange={setNewPassword}
          error={errorText("newPassword")}
        />
        <TextField
          id="confirmPassword"
          label={t("auth.fields.confirmNewPassword")}
          type="password"
          icon="lock"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={errorText("confirmPassword")}
        />

        <PrimaryButton loading={reset.isPending} loadingLabel={t("auth.reset.submitting")}>
          {t("auth.reset.submit")}
        </PrimaryButton>
      </form>

      <ResendCode secondsLeft={secondsLeft} pending={resend.isPending} onResend={onResend} />
    </>
  );
}
