import { useTranslation } from "react-i18next";
import { theme } from "@/theme/theme";
import { API_URL } from "@/services/apiClient";

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <section style={{ display: "grid", gap: theme.space.lg, maxWidth: theme.layout.textWidth }}>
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
        {t("home.title")}
      </h1>
      <p style={{ margin: 0, fontSize: theme.size.lg, color: theme.textMuted, textWrap: "pretty" }}>
        {t("home.lead")}
      </p>

    </section>
  );
}
