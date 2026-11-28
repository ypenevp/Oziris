import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { theme } from "@/theme/theme";

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section
      style={{
        display: "grid",
        gap: theme.space.lg,
        justifyItems: "start",
        width: "100%",
        maxWidth: theme.layout.maxWidth,
        margin: "0 auto",
        padding: `${theme.space.xxl} ${theme.space.lg}`,
      }}
    >
      <h1 style={{ margin: 0, fontSize: theme.size.xxl, fontWeight: theme.weight.semibold }}>{t("notFound.title")}</h1>
      <Link to="/" style={{ color: theme.primaryText, textUnderlineOffset: "0.2em" }}>
        {t("notFound.backHome")}
      </Link>
    </section>
  );
}
