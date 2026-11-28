import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

export default function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p
      id={id}
      style={{
        margin: 0,
        display: "flex",
        alignItems: "flex-start",
        gap: theme.space.xs,
        fontSize: theme.size.sm,
        fontWeight: theme.weight.medium,
        color: theme.danger,
      }}
    >
      <Icon name="alert" size="1.05em" style={{ marginTop: "0.15em" }} />
      <span>{children}</span>
    </p>
  );
}
