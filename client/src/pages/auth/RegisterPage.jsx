import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import AuthHeading from "@/components/auth/AuthHeading";
import CheckboxField from "@/components/auth/CheckboxField";
import ErrorSummary from "@/components/auth/ErrorSummary";
import Notice from "@/components/auth/Notice";
import TextField from "@/components/auth/TextField";
import { altLineStyle, formStyle, linkStyle, twoColumnsStyle } from "@/components/auth/fieldStyles";
import PrimaryButton from "@/components/PrimaryButton";
import { useRegister } from "@/hooks/useAuth";
import { apiErrorMessage, serverFieldErrors } from "@/utils/apiErrors";
import {
  confirmPasswordError,
  emailError,
  nameError,
  newPasswordError,
  PASSWORD_MAX,
  PASSWORD_MIN,
  withoutEmpty,
} from "@/utils/validation";

const ORDER = ["firstName", "lastName", "email", "password", "confirmPassword", "terms"];

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const register = useRegister();

  const [values, setValues] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "" });
  const [terms, setTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [attempt, setAttempt] = useState(0);

  const setValue = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));

  const onSubmit = (e) => {
    e.preventDefault();
    register.reset();
    const payload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      password: values.password,
    };
    const errors = withoutEmpty({
      firstName: nameError(payload.firstName, "validation.firstNameRequired"),
      lastName: nameError(payload.lastName, "validation.lastNameRequired"),
      email: emailError(payload.email),
      password: newPasswordError(values.password),
      confirmPassword: confirmPasswordError(values.password, values.confirmPassword),
      terms: terms ? null : "validation.termsRequired",
    });
    setFieldErrors(errors);
    setAttempt((n) => n + 1);
    if (Object.keys(errors).length) return;

    register.mutate(payload, {
      onSuccess: () => navigate("/verify-email", { state: { email: payload.email } }),
    });
  };

  const shown = { ...serverFieldErrors(register.error), ...fieldErrors };
  const summary = ORDER.filter((id) => shown[id]).map((id) => ({ id, text: t(shown[id]) }));
  const errorText = (name) => shown[name] && t(shown[name]);
  const generalError = register.error && !Object.keys(serverFieldErrors(register.error)).length;

  return (
    <>
      <AuthHeading title={t("auth.register.title")} lead={t("auth.register.lead")} />

      <form noValidate onSubmit={onSubmit} style={formStyle}>
        <ErrorSummary items={summary} focusKey={summary.length ? attempt : 0} />
        {generalError && (
          <Notice
            action={
              register.error.status === 409 && (
                <Link to="/login" state={{ email: values.email.trim() }} style={linkStyle}>
                  {t("auth.register.goToLogin")}
                </Link>
              )
            }
          >
            {apiErrorMessage(register.error, t, { 409: "auth.register.emailTaken" })}
          </Notice>
        )}

        <div style={twoColumnsStyle}>
          <TextField
            id="firstName"
            label={t("auth.fields.firstName")}
            icon="user"
            autoComplete="given-name"
            value={values.firstName}
            onChange={setValue("firstName")}
            error={errorText("firstName")}
          />
          <TextField
            id="lastName"
            label={t("auth.fields.lastName")}
            autoComplete="family-name"
            value={values.lastName}
            onChange={setValue("lastName")}
            error={errorText("lastName")}
          />
        </div>
        <TextField
          id="email"
          label={t("auth.fields.email")}
          type="email"
          icon="mail"
          placeholder={t("auth.fields.emailPlaceholder")}
          autoComplete="email"
          value={values.email}
          onChange={setValue("email")}
          error={errorText("email")}
        />
        <TextField
          id="password"
          label={t("auth.fields.password")}
          type="password"
          icon="lock"
          hint={t("auth.fields.passwordHint", { min: PASSWORD_MIN, max: PASSWORD_MAX })}
          autoComplete="new-password"
          value={values.password}
          onChange={setValue("password")}
          error={errorText("password")}
        />
        <TextField
          id="confirmPassword"
          label={t("auth.fields.confirmPassword")}
          type="password"
          icon="lock"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={setValue("confirmPassword")}
          error={errorText("confirmPassword")}
        />
        <CheckboxField id="terms" checked={terms} onChange={setTerms} error={errorText("terms")}>
          <Trans
            i18nKey="auth.register.terms"
            components={{
              terms: <Link to="/terms" style={linkStyle} />,
              privacy: <Link to="/privacy" style={linkStyle} />,
            }}
          />
        </CheckboxField>

        <PrimaryButton loading={register.isPending} loadingLabel={t("auth.register.submitting")}>
          {t("auth.register.submit")}
        </PrimaryButton>
      </form>

      <p style={altLineStyle}>
        {t("auth.register.haveAccount")}{" "}
        <Link to="/login" style={linkStyle}>
          {t("auth.register.login")}
        </Link>
      </p>
    </>
  );
}
