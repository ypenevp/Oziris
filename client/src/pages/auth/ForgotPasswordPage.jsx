import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import AuthHeading from "@/components/auth/AuthHeading";
import ErrorSummary from "@/components/auth/ErrorSummary";
import Notice from "@/components/auth/Notice";
import TextField from "@/components/auth/TextField";
import { formStyle } from "@/components/auth/fieldStyles";
import PrimaryButton from "@/components/PrimaryButton";
import { useForgotPassword } from "@/hooks/useAuth";
import { apiErrorMessage } from "@/utils/apiErrors";
import { emailError } from "@/utils/validation";

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const forgot = useForgotPassword();

  const [email, setEmail] = useState(location.state?.email ?? "");
  const [errorKey, setErrorKey] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const onSubmit = (e) => {
    e.preventDefault();
    forgot.reset();
    const trimmed = email.trim();
    const key = emailError(trimmed);
    setErrorKey(key);
    setAttempt((n) => n + 1);
    if (key) return;

    forgot.mutate(
      { email: trimmed },
      { onSuccess: () => navigate("/reset-password", { state: { email: trimmed } }) }
    );
  };

  const summary = errorKey ? [{ id: "email", text: t(errorKey) }] : [];

  return (
    <>
      <AuthHeading
        backTo="/login"
        backLabel={t("auth.forgot.back")}
        title={t("auth.forgot.title")}
        lead={t("auth.forgot.lead")}
      />

      <form noValidate onSubmit={onSubmit} style={formStyle}>
        <ErrorSummary items={summary} focusKey={summary.length ? attempt : 0} />
        {forgot.error && <Notice>{apiErrorMessage(forgot.error, t)}</Notice>}

        <TextField
          id="email"
          label={t("auth.fields.email")}
          type="email"
          icon="mail"
          placeholder={t("auth.fields.emailPlaceholder")}
          autoComplete="email"
          value={email}
          onChange={setEmail}
          error={errorKey && t(errorKey)}
        />

        <PrimaryButton loading={forgot.isPending} loadingLabel={t("auth.forgot.submitting")}>
          {t("auth.forgot.submit")}
        </PrimaryButton>
      </form>
    </>
  );
}
