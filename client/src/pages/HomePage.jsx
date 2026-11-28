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
    </section>
  );
}
