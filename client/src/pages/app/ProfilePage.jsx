import { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import CheckboxField from "@/components/auth/CheckboxField";
import Notice from "@/components/auth/Notice";
import TextField from "@/components/auth/TextField";
import Icon from "@/components/Icon";
import Button from "@/components/ui/Button";
import ProfileField from "@/components/ui/ProfileField";
import { useLogout } from "@/hooks/useAuth";
import PageHeader from "@/components/ui/PageHeader";
import SectionHeading from "@/components/ui/SectionHeading";
import { useCitizenProfile, useDeleteAccount, useRegions, useUpdateCitizenProfile } from "@/hooks/useCitizen";
import { useProfile } from "@/hooks/useProfile";
import useRole from "@/hooks/useRole";
import { theme } from "@/theme/theme";
import { mutedText, readingPage } from "@/theme/ui";
import { apiErrorMessage } from "@/utils/apiErrors";
import { formatFieldValue } from "@/utils/formatField";
import { editableFromProfile, PROFILE_SECTIONS, PROTECTED_FIELDS } from "@/utils/profileFields";

const lockedRow = { display: "grid", gap: theme.space.xs, padding: `${theme.space.md} 0`, borderBottom: `1px solid ${theme.border}` };

function LockedSection({ profile }) {
  const { t, i18n } = useTranslation();
  const rows = [["age", profile.age], ...PROTECTED_FIELDS.map((f) => [f, formatFieldValue(f, profile[f], t, i18n.language)])];
  return (
    <section aria-labelledby="h-locked" style={{ display: "grid", gap: theme.space.sm }}>
      <SectionHeading id="h-locked">
        <span style={{ display: "inline-flex", alignItems: "center", gap: theme.space.sm }}>
          <Icon name="lockSmall" size="1em" />
          {t("profile.lockedTitle")}
        </span>
      </SectionHeading>
      <dl style={{ margin: 0 }}>
        {rows.map(([f, text]) => (
          <div key={f} style={lockedRow}>
            <dt style={mutedText}>{t(`fields.${f}`)}</dt>
            <dd style={{ margin: 0, fontSize: theme.size.lg, fontWeight: theme.weight.semibold }}>{text}</dd>
          </div>
        ))}
      </dl>
      <p style={{ ...mutedText, paddingTop: theme.space.sm }}>{t("profile.lockedExplain")}</p>
    </section>
  );
}

function PrivacySection() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const remove = useDeleteAccount();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!password) next.deletePassword = t("validation.passwordRequired");
    if (!confirm) next.deleteConfirm = t("profile.deleteConfirmRequired");
    setErrors(next);
    if (Object.keys(next).length) return;
    remove.mutate(password, { onSuccess: () => navigate("/login", { replace: true, state: { notice: "auth.login.deleted" } }) });
  };

  return (
    <section aria-labelledby="h-privacy" style={{ display: "grid", gap: theme.space.lg }}>
      <SectionHeading id="h-privacy">{t("profile.privacyTitle")}</SectionHeading>
      <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.md }}>
        {!open && (
          <Button variant="dangerQuiet" icon="trash" onClick={() => setOpen(true)}>
            {t("profile.deleteTitle")}
          </Button>
        )}
      </div>
      {open && (
        <form id="delete-form" noValidate onSubmit={submit} style={{ display: "grid", gap: theme.space.lg, padding: theme.space.xl, border: `1.5px solid ${theme.danger}`, borderRadius: theme.radius.sm }}>
          <h3 style={{ margin: 0, fontSize: theme.size.lg, color: theme.danger }}>{t("profile.deleteTitle")}</h3>
          <p style={{ margin: 0 }}>{t("profile.deleteLead")}</p>
          {remove.isError && <Notice>{remove.error.status === 401 ? t("profile.wrongPassword") : apiErrorMessage(remove.error, t, { 501: "profile.deleteUnavailable" })}</Notice>}
          <TextField id="deletePassword" label={t("profile.deletePassword")} type="password" icon="lock" autoComplete="current-password" value={password} onChange={setPassword} error={errors.deletePassword} />
          <CheckboxField id="deleteConfirm" checked={confirm} onChange={setConfirm} error={errors.deleteConfirm}>
            {t("profile.deleteConfirm")}
          </CheckboxField>
          <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.md }}>
            <Button type="submit" variant="danger" icon="trash" loading={remove.isPending}>
              {t("profile.deleteButton")}
            </Button>
            <Button variant="quiet" icon="close" onClick={() => setOpen(false)} disabled={remove.isPending}>
              {t("common.cancel")}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

export default function ProfilePage() {
  const { t } = useTranslation();
  const update = useUpdateCitizenProfile();
  const logout = useLogout();
  const account = useProfile();
  const profile = useCitizenProfile();
  const regions = useRegions();
  const role = useRole();
  const p = profile.data;
  const values = editableFromProfile(p);
  const save = (id, value) => update.mutate({ ...values, [id]: value });
  const fullName = [account.data?.firstName, account.data?.lastName].filter(Boolean).join(" ");

  return (
    <div style={readingPage}>
      <PageHeader eyebrow={account.data?.email} title={fullName || t("profile.title")}  />

      {PROFILE_SECTIONS.map((s) => (
        <section key={s.id} aria-labelledby={`h-${s.id}`} style={{ display: "grid" }}>
          <SectionHeading id={`h-${s.id}`}>{t(`profile.sections.${s.id}`)}</SectionHeading>
          {s.fields.map((f) => (
            <ProfileField key={f.id} field={f} values={values} regions={regions.data ?? []} saving={update.isPending} onSave={save} />
          ))}
        </section>
      ))}

      {update.isError && <Notice>{apiErrorMessage(update.error, t)}</Notice>}
      <div role="status" style={{ color: theme.success }}>{update.isSuccess ? t("profile.savedShort") : ""}</div>
      <LockedSection profile={p} />
      {role === "ADMIN" && <div><Button to="/admin/review" iconEnd="chevronRight">{t("admin.title")}</Button></div>}
      <div><Button variant="secondary" icon="logout" loading={logout.isPending} onClick={() => logout.mutate()}>{t("nav.logout")}</Button></div>
      <PrivacySection />
    </div>
  );
}
