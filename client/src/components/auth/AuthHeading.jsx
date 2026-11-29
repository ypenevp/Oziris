import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

export default function AuthHeading({ title, lead, backTo = "/", backLabel, backState, icon }) {
  const { t } = useTranslation();
  return (
    <div>
      <Link
        to={backTo}
        state={backState}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: theme.space.sm,
          minHeight: "2.75rem",
          marginBottom: theme.space.xl,
          color: theme.primaryText,
          fontWeight: theme.weight.semibold,
          textDecorationLine: "none",
        }}
      >
        <Icon name="chevronLeft" size="1.1em" />
        {backLabel ?? t("auth.toStart")}
      </Link>
      {icon && (
        <div style={{ display: "grid", placeItems: "center", width: "3.5rem", height: "3.5rem", marginBottom: theme.space.lg, borderRadius: "50%", border: `1px solid ${theme.border}`, color: theme.primaryText }}>
          <Icon name={icon} size="1.6rem" />
        </div>
      )}
      <h1
        style={{
          margin: 0,
          fontFamily: theme.font.display,
          fontSize: "clamp(2.25rem, 1.6rem + 2.2vw, 3.25rem)",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.02em",
          textWrap: "balance",
        }}
      >
        {title}
      </h1>
      {lead && <p style={{ margin: `${theme.space.lg} 0 0`, fontSize: theme.size.md, color: theme.textMuted, textWrap: "pretty", overflowWrap: "anywhere" }}>{lead}</p>}
    </div>
  );
}
