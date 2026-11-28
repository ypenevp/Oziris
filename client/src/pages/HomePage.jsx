import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useProfile } from "@/hooks/useProfile";
import { theme } from "@/theme/theme";

export default function HomePage() {
  const { t } = useTranslation();
  const { data: profile } = useProfile();
  const name = profile?.firstName;

  return (
    <section
      style={{
        display: "grid",
        gap: theme.space.lg,
        width: "100%",
        maxWidth: theme.layout.maxWidth,
        margin: "0 auto",
        padding: `${theme.space.xxl} ${theme.space.lg}`,
      }}
    >
      <h1
        style={{
          margin: 0,
          fontFamily: theme.font.display,
          fontSize: theme.size.display,
          fontWeight: theme.weight.semibold,
          lineHeight: theme.lineHeight.tight,
          textWrap: "balance",
        }}
      >
        {name ? t("home.greeting", { name }) : t("home.greetingNoName")}
      </h1>
      <p style={{ margin: 0, maxWidth: theme.layout.textWidth, fontSize: theme.size.lg, color: theme.textMuted, textWrap: "pretty" }}>
        {t("home.placeholder")}
      </p>
      <Link to="/profile" className="oz-btn" style={{ display: "inline-flex", alignItems: "center", width: "fit-content", minHeight: theme.layout.tapTarget, padding: `${theme.space.md} ${theme.space.xl}`, background: theme.primary, color: theme.onPrimary, borderRadius: theme.radius.sm, textDecoration: "none", fontWeight: theme.weight.semibold }}>
        {t("citizenProfile.open")}
      </Link>
    </section>
  );
}
