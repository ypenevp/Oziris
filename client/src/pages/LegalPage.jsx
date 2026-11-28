import { useTranslation } from "react-i18next";
import { theme } from "@/theme/theme";

export default function LegalPage({ titleKey }) {
  const { t } = useTranslation();

  return (
    <section
      style={{
        display: "grid",
        gap: theme.space.lg,
        width: "100%",
        maxWidth: theme.layout.textWidth,
        margin: "0 auto",
        padding: `${theme.space.xxl} ${theme.space.lg}`,
      }}
    >
      <h1 style={{ margin: 0, fontSize: theme.size.xxl, fontWeight: theme.weight.semibold }}>{t(titleKey)}</h1>
      <p style={{ margin: 0, color: theme.textMuted }}>{t("legal.pending")}</p>
    </section>
  );
}
