import { Link } from "react-router";
import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

export default function AuthHeading({ title, lead, backTo, backLabel, backState, icon }) {
  return (
    <div>
      {backTo && (
        <Link
          to={backTo}
          state={backState}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: theme.space.sm,
            marginBottom: theme.space.xl,
            fontSize: theme.size.sm,
            color: theme.primaryText,
            textUnderlineOffset: "0.2em",
          }}
        >
          <Icon name="back" size="1.1em" />
          {backLabel}
        </Link>
      )}
      {icon && (
        <div
          style={{
            display: "grid",
            placeItems: "center",
            width: "3.5rem",
            height: "3.5rem",
            marginBottom: theme.space.lg,
            borderRadius: "50%",
            background: theme.surfaceSunken,
            color: theme.primaryText,
          }}
        >
          <Icon name={icon} size="1.6rem" />
        </div>
      )}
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
        {title}
      </h1>
      {lead && <p style={{ margin: `${theme.space.sm} 0 0`, color: theme.textMuted, textWrap: "pretty", overflowWrap: "anywhere" }}>{lead}</p>}
    </div>
  );
}
