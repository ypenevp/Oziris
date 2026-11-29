import { Link } from "react-router";
import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

export default function RowLink({ to, children, muted = false, trailing = "chevronRight" }) {
  return (
    <Link
      to={to}
      className="oz-row"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        alignItems: "center",
        gap: theme.space.lg,
        padding: `${theme.space.lg} ${theme.space.md}`,
        margin: `0 calc(${theme.space.md} * -1)`,
        borderRadius: theme.radius.sm,
        color: muted ? theme.textMuted : theme.text,
        textDecoration: "none",
        minWidth: 0,
      }}
    >
      <span style={{ display: "grid", gap: theme.space.xs, minWidth: 0 }}>{children}</span>
      <span aria-hidden="true" className="oz-chevron" style={{ color: theme.primaryText, display: "grid", placeItems: "center", width: theme.layout.tapTarget, minHeight: theme.layout.tapTarget }}>
        <Icon name={trailing} size="1.35em" />
      </span>
    </Link>
  );
}
