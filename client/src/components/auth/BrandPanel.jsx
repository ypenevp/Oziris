import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

const FACTS = ["brand.fact1", "brand.fact2", "brand.fact3"];

const smallLabel = { fontSize: theme.size.sm, color: theme.textMuted };

export default function BrandPanel() {
  const { t } = useTranslation();

  return (
    <aside
      aria-label={t("brand.label")}
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: theme.space.xxl,
        minWidth: 0,
        padding: "3.5rem 3.5rem 3.5rem 4rem",
        background: theme.surfaceSunken,
        borderRight: `1px solid ${theme.border}`,
      }}
    >
      <p
        style={{
          margin: 0,
          maxWidth: "15em",
          fontFamily: theme.font.display,
          fontSize: "clamp(1.75rem, 1rem + 1.6vw, 2.25rem)",
          fontWeight: theme.weight.semibold,
          lineHeight: 1.18,
          letterSpacing: "-0.01em",
          textWrap: "balance",
        }}
      >
        {t("brand.title")}
      </p>

      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: theme.space.md }}>
        {FACTS.map((key) => (
          <li key={key} style={{ display: "flex", gap: theme.space.md, alignItems: "flex-start" }}>
            <span style={{ color: theme.primaryText, marginTop: "0.15em" }}>
              <Icon name="check" size="1.25em" />
            </span>
            <span>{t(key)}</span>
          </li>
        ))}
      </ul>

      <article
        style={{
          display: "grid",
          gap: theme.space.md,
          maxWidth: "28rem",
          padding: `${theme.space.xl} ${theme.space.xl}`,
          background: theme.surface,
          border: `1px solid ${theme.border}`,
          borderRadius: theme.radius.md,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: theme.space.md, flexWrap: "wrap" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: theme.space.xs,
              padding: "0.25em 0.7em",
              fontSize: theme.size.sm,
              fontWeight: theme.weight.medium,
              color: theme.status.applicable,
              background: theme.status.applicableBg,
              border: "1px solid currentColor",
              borderRadius: theme.radius.pill,
            }}
          >
            <Icon name="check" size="1em" />
            {t("brand.sampleStatus")}
          </span>
          <span
            style={{
              padding: "0.1em 0.65em",
              fontSize: "0.8125rem",
              color: theme.textMuted,
              background: theme.surfaceSunken,
              border: `1px solid ${theme.border}`,
              borderRadius: theme.radius.pill,
            }}
          >
            {t("brand.sampleTag")}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: theme.size.lg, fontWeight: theme.weight.semibold }}>{t("brand.sampleTitle")}</p>
        <dl style={{ margin: 0, display: "grid", gap: theme.space.sm }}>
          <div>
            <dt style={smallLabel}>{t("brand.sampleWhyLabel")}</dt>
            <dd style={{ margin: 0 }}>{t("brand.sampleWhy")}</dd>
          </div>
          <div>
            <dt style={smallLabel}>{t("brand.sampleInstitutionLabel")}</dt>
            <dd style={{ margin: 0 }}>{t("brand.sampleInstitution")}</dd>
          </div>
        </dl>
      </article>
    </aside>
  );
}
