import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import Notice from "@/components/auth/Notice";
import ProfileSection, { buttonStyle, fieldGrid, ProfileValue, sectionStyle } from "@/components/profile/ProfileSection";
import { useProfile } from "@/hooks/useProfile";
import { useCitizenProfile, useSaveCitizenProfile } from "@/hooks/useCitizenProfile";
import { isProvided, profileSections } from "@/mocks/citizenProfile";
import { theme } from "@/theme/theme";
import { apiErrorMessage } from "@/utils/apiErrors";

const pageStyle = {
  width: "100%", maxWidth: theme.layout.maxWidth, margin: "0 auto",
  padding: `${theme.space.xxl} ${theme.space.lg}`,
  display: "grid", gap: theme.space.xl, minWidth: 0,
};

function CitizenProfileContent({ account }) {
  const { t } = useTranslation();
  const { data: profile, isPending } = useCitizenProfile(account.id);
  const save = useSaveCitizenProfile(account.id);
  if (isPending || !profile) return <p role="status">{t("common.loading")}</p>;
  const fields = profileSections.flatMap((section) => section.fields);
  const filled = fields.filter(({ id }) => isProvided(profile[id])).length;
  const percent = Math.round(filled / fields.length * 100);
  const fullName = [account.firstName, account.lastName].filter(Boolean).join(" ");

  return <>
    <section style={{ ...sectionStyle, background: theme.surfaceSunken }} aria-labelledby="profile-summary">
      <div style={{ display: "flex", alignItems: "center", gap: theme.space.lg, flexWrap: "wrap" }}>
        <span style={{ display: "grid", placeItems: "center", width: "4rem", height: "4rem", borderRadius: theme.radius.pill, background: theme.primary, color: theme.onPrimary }}><Icon name="user" size="2rem" /></span>
        <div style={{ minWidth: 0, flex: "1 1 12rem" }}>
          <h2 id="profile-summary" style={{ margin: 0, fontSize: theme.size.xxl, overflowWrap: "anywhere" }}>{fullName || t("citizenProfile.title")}</h2>
          <p style={{ margin: 0, color: theme.textMuted, overflowWrap: "anywhere" }}>{account.email}</p>
        </div>
        <strong style={{ fontSize: theme.size.xxl, color: theme.primaryText }}>{percent}%</strong>
      </div>
      <div style={{ display: "grid", gap: theme.space.sm }}>
        <label htmlFor="profile-progress" style={{ fontWeight: theme.weight.medium }}>{t("citizenProfile.completion", { filled, total: fields.length })}</label>
        <progress id="profile-progress" value={filled} max={fields.length} style={{ width: "100%", height: "0.85rem", accentColor: theme.primary }} />
        <p style={{ margin: 0, fontSize: theme.size.sm, color: theme.textMuted }}>{t("citizenProfile.optional")}</p>
      </div>
    </section>
    <aside style={{ ...sectionStyle, gap: theme.space.sm }}>
      <strong style={{ display: "flex", alignItems: "center", gap: theme.space.sm }}><Icon name="alert" />{t("citizenProfile.previewTitle")}</strong>
      <p style={{ margin: 0, color: theme.textMuted }}>{t("citizenProfile.previewDescription")}</p>
    </aside>
    <section aria-labelledby="account-details" style={sectionStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: theme.space.md, flexWrap: "wrap" }}>
        <span style={{ background: theme.surfaceSunken, padding: theme.space.md, borderRadius: theme.radius.sm, color: theme.primaryText }}><Icon name="lock" size="1.4rem" /></span>
        <h2 id="account-details" style={{ margin: 0, fontSize: theme.size.xl }}>{t("citizenProfile.account")}</h2>
      </div>
      <p style={{ margin: 0, color: theme.textMuted, fontSize: theme.size.sm }}>{t("citizenProfile.accountLocked")}</p>
      <dl style={{ ...fieldGrid, margin: 0 }}>
        <ProfileValue label={t("auth.fields.firstName")}>{account.firstName || t("citizenProfile.notProvided")}</ProfileValue>
        <ProfileValue label={t("auth.fields.lastName")}>{account.lastName || t("citizenProfile.notProvided")}</ProfileValue>
        <ProfileValue label={t("auth.fields.email")}>{account.email || t("citizenProfile.notProvided")}</ProfileValue>
      </dl>
    </section>
    <div style={{ display: "grid", gap: theme.space.lg, gridTemplateColumns: "repeat(auto-fit, minmax(min(26rem, 100%), 1fr))", alignItems: "start" }}>
      {profileSections.map((section) => <ProfileSection key={section.id} section={section} profile={profile} onSave={save.mutateAsync} />)}
    </div>
  </>;
}

export default function ProfilePage() {
  const { t } = useTranslation();
  const account = useProfile();
  return <div style={pageStyle}>
    <Link to="/" style={{ color: theme.primaryText, width: "fit-content", display: "inline-flex", alignItems: "center", gap: theme.space.sm, minHeight: theme.layout.tapTarget }}><Icon name="back" />{t("citizenProfile.back")}</Link>
    <header style={{ display: "grid", gap: theme.space.sm }}>
      <h1 style={{ margin: 0, fontSize: theme.size.display, lineHeight: theme.lineHeight.tight }}>{t("citizenProfile.title")}</h1>
      <p style={{ margin: 0, color: theme.textMuted, maxWidth: theme.layout.textWidth, fontSize: theme.size.lg }}>{t("citizenProfile.description")}</p>
    </header>
    {account.isPending ? <p role="status">{t("common.loading")}</p> : account.isError || account.data?.id == null ? <Notice action={<button type="button" style={buttonStyle} onClick={() => account.refetch()}>{t("common.tryAgain")}</button>}>{apiErrorMessage(account.error, t) || t("errors.generic")}</Notice> : <CitizenProfileContent key={account.data.id} account={account.data} />}
  </div>;
}
