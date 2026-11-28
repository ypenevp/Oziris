import { useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import PrimaryButton from "@/components/PrimaryButton";
import { theme } from "@/theme/theme";

export default function WelcomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div style={{ display: "grid", justifyItems: "center", textAlign: "center" }}>
      <div
        style={{
          display: "grid",
          placeItems: "center",
          width: "4.5rem",
          height: "4.5rem",
          marginBottom: theme.space.lg,
          borderRadius: "50%",
          border: `2px solid ${theme.success}`,
          background: theme.successBg,
          color: theme.success,
        }}
      >
        <Icon name="check" size="2.2rem" />
      </div>
      <h1
        style={{
          margin: 0,
          fontFamily: theme.font.display,
          fontSize: theme.size.xxl,
          fontWeight: theme.weight.semibold,
          lineHeight: theme.lineHeight.tight,
          textWrap: "balance",
        }}
      >
        {t("auth.welcome.title")}
      </h1>
      <p style={{ margin: `${theme.space.sm} 0 1.75rem`, color: theme.textMuted, textWrap: "pretty" }}>
        {t("auth.welcome.lead")}
      </p>
      <PrimaryButton type="button" onClick={() => navigate("/login", { state: { email: location.state?.email } })}>
        {t("auth.welcome.login")}
      </PrimaryButton>
    </div>
  );
}
