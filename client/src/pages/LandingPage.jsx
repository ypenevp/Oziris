import { Navigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "@/components/ui/Button";
import Icon from "@/components/Icon";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import useAuthStore, { selectIsAuthenticated } from "@/store/AuthStore";
import { theme } from "@/theme/theme";
import { pageStyle } from "@/theme/ui";

const EXAMPLES = [
  { key: "right", color: theme.textMuted },
  { key: "deadline", color: theme.danger },
];

const eyebrow = { margin: 0, fontSize: theme.size.sm, fontWeight: theme.weight.semibold, letterSpacing: "0.08em", textTransform: "uppercase" };

function ExampleCard() {
  const { t } = useTranslation();
  return (
    <figure aria-label={t("landing.exampleLabel")} style={{ margin: 0, padding: `${theme.space.xl} ${theme.space.xl} ${theme.space.lg}`, border: `1px solid ${theme.border}`, borderTop: `5px solid ${theme.primary}`, borderRadius: theme.radius.sm, display: "grid", gap: theme.space.xs }}>
      <figcaption style={{ display: "grid", gap: theme.space.xs, paddingBottom: theme.space.md }}>
        <span style={{ ...eyebrow, fontWeight: theme.weight.regular, color: theme.textMuted }}>{t("landing.example")}</span>
        <span style={{ fontSize: theme.size.xl, fontWeight: theme.weight.semibold, lineHeight: 1.2 }}>{t("landing.exampleTitle")}</span>
      </figcaption>
      {EXAMPLES.map((item, index) => (
        <div key={item.key} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: theme.space.lg, padding: `${theme.space.lg} 0`, borderTop: index ? `1px solid ${theme.border}` : "none" }}>
          <div style={{ display: "grid", gap: theme.space.xs }}>
            <span style={{ fontSize: theme.size.sm, fontWeight: theme.weight.semibold, color: item.color }}>{t(`landing.${item.key}Label`)}</span>
            <span style={{ fontSize: theme.size.lg, fontWeight: theme.weight.semibold }}>{t(`landing.${item.key}Title`)}</span>
            <span style={{ fontSize: theme.size.sm, color: theme.textMuted }}>{t(`landing.${item.key}Text`)}</span>
          </div>
          <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: "3rem", height: "3rem", border: `1px solid ${theme.border}`, borderRadius: theme.radius.sm, color: theme.primaryText }}>
            <Icon name="chevronRight" size="1.3em" />
          </span>
        </div>
      ))}
    </figure>
  );
}

export default function LandingPage() {
  const { t } = useTranslation();
  const authenticated = useAuthStore(selectIsAuthenticated);
  const wide = useMediaQuery("(min-width: 55em)");
  if (authenticated) return <Navigate to="/home" replace />;

  return (
    <div style={{ ...pageStyle, paddingTop: wide ? "6rem" : theme.space.xxl, paddingBottom: "5rem" }}>
      <section style={{ display: "grid", gridTemplateColumns: wide ? "minmax(0, 1.1fr) minmax(0, 0.9fr)" : "minmax(0, 1fr)", alignItems: "center", gap: wide ? "5rem" : theme.space.xxxl, paddingBottom: "4rem", borderBottom: `1px solid ${theme.border}` }}>
        <div style={{ display: "grid", gap: theme.space.xl, justifyItems: "start" }}>
          <div style={{ display: "grid", gap: theme.space.md }}>
            <p style={{ ...eyebrow, color: theme.primaryText }}>{t("landing.eyebrow")}</p>
            <h1 style={{ margin: 0, fontSize: "clamp(2.5rem, 1.4rem + 3.8vw, 4.5rem)", fontWeight: 700, lineHeight: 1.02, letterSpacing: "-0.04em" }}>
              {t("landing.titleRights")}
              <br />
              {t("landing.titleObligations")}
              <br />
              <span style={{ color: theme.primaryText }}>{t("landing.highlight")}</span>
            </h1>
          </div>
          <p style={{ margin: 0, maxWidth: "40ch", fontSize: theme.size.lg, color: theme.textMuted }}>{t("landing.lead")}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.md }}>
            <Button to="/register" iconEnd="arrowRight" style={{ minHeight: "3.75rem", padding: `0 ${theme.space.xl}` }}>
              {t("landing.start")}
            </Button>
            <Button to="/login" variant="quiet" style={{ minHeight: "3.75rem", padding: `0 ${theme.space.xl}` }}>
              {t("landing.login")}
            </Button>
          </div>
        </div>
        <ExampleCard />
      </section>
    </div>
  );
}
