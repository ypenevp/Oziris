import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

const VARIANTS = {
  error: { color: theme.danger, background: theme.dangerBg, icon: "alert", role: "alert" },
  success: { color: theme.success, background: theme.successBg, icon: "check", role: "status" },
};

export default function Notice({ variant = "error", children, action }) {
  if (!children) return null;
  const v = VARIANTS[variant];

  return (
    <div
      role={v.role}
      style={{
        display: "grid",
        gap: theme.space.xs,
        padding: `${theme.space.md} ${theme.space.lg}`,
        border: `1.5px solid ${v.color}`,
        borderRadius: theme.radius.sm,
        background: v.background,
      }}
    >
      <strong style={{ display: "flex", alignItems: "flex-start", gap: theme.space.sm, color: v.color, fontWeight: theme.weight.semibold }}>
        <Icon name={v.icon} size="1.1em" style={{ marginTop: "0.2em" }} />
        <span>{children}</span>
      </strong>
      {action}
    </div>
  );
}
