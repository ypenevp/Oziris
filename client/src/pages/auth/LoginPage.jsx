import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import AuthHeading from "@/components/auth/AuthHeading";
import ErrorSummary from "@/components/auth/ErrorSummary";
import Notice from "@/components/auth/Notice";
import TextField from "@/components/auth/TextField";
import { altLineStyle, formStyle, linkStyle } from "@/components/auth/fieldStyles";
import PrimaryButton from "@/components/PrimaryButton";
import { useLogin } from "@/hooks/useAuth";
import { theme } from "@/theme/theme";
import { apiErrorMessage } from "@/utils/apiErrors";
import { safeInternalPath } from "@/utils/safeUrl";
import { emailError, withoutEmpty } from "@/utils/validation";

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();

  const [email, setEmail] = useState(location.state?.email ?? "");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [attempt, setAttempt] = useState(0);

  const onSubmit = (e) => {
    e.preventDefault();
    login.reset();
    const trimmed = email.trim();
    const errors = withoutEmpty({
      email: emailError(trimmed),
      password: password ? null : "validation.passwordRequired",
    });
    setFieldErrors(errors);
    setAttempt((n) => n + 1);
    if (Object.keys(errors).length) return;

    login.mutate(
      { email: trimmed, password },
      { onSuccess: () => navigate(safeInternalPath(location.state?.from), { replace: true }) }
    );
  };

  const summary = Object.entries(fieldErrors).map(([id, key]) => ({ id, text: t(key) }));
  const notVerified = login.error?.status === 403;

  return (
    <>
      <AuthHeading title={t("auth.login.title")} lead={t("auth.login.lead")} />

      <form noValidate onSubmit={onSubmit} style={formStyle}>
        {location.state?.notice && !login.error && <Notice variant="success">{t(location.state.notice)}</Notice>}
        <ErrorSummary items={summary} focusKey={summary.length ? attempt : 0} />
        {login.error && (
          <Notice
            action={
              notVerified && (
                <Link to="/verify-email" state={{ email: email.trim() }} style={linkStyle}>
                  {t("auth.login.verifyNow")}
                </Link>
              )
            }
          >
            {apiErrorMessage(login.error, t, { 401: /inactive/i.test(login.error.message) ? "auth.login.inactive" : "auth.login.invalid", 403: "auth.login.notVerified" })}
          </Notice>
        )}

        <TextField
          id="email"
          label={t("auth.fields.email")}
          type="email"
          placeholder={t("auth.fields.emailPlaceholder")}
          autoComplete="email"
          value={email}
          onChange={setEmail}
          error={fieldErrors.email && t(fieldErrors.email)}
        />
        <TextField
          id="password"
          label={t("auth.fields.password")}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          error={fieldErrors.password && t(fieldErrors.password)}
        />

        <PrimaryButton loading={login.isPending} loadingLabel={t("auth.login.submitting")} iconEnd="arrowRight">
          {t("auth.login.submit")}
        </PrimaryButton>
      </form>

      <p style={altLineStyle}>
        <Link to="/forgot-password" state={{ email: email.trim() }} style={linkStyle}>
          {t("auth.login.forgot")}
        </Link>
        <span aria-hidden="true" style={{ margin: `0 ${theme.space.sm}` }}>·</span>
        <Link to="/register" style={linkStyle}>
          {t("auth.login.createAccount")}
        </Link>
      </p>
    </>
  );
}
