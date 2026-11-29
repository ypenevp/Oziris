import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

export default function PrimaryButton({ children, loading = false, loadingLabel, type = "submit", onClick, iconEnd }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={loading}
      aria-busy={loading || undefined}
      className="oz-btn"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: theme.space.sm,
        width: "100%",
        minHeight: "3.5rem",
        paddingInline: theme.space.xl,
        border: 0,
        borderRadius: theme.radius.sm,
        background: theme.primary,
        color: theme.onPrimary,
        font: "inherit",
        fontSize: theme.size.md,
        fontWeight: theme.weight.semibold,
        cursor: loading ? "progress" : "pointer",
      }}
    >
      {loading && (
        <span
          aria-hidden="true"
          style={{
            width: "1.1em",
            height: "1.1em",
            borderRadius: "50%",
            border: "2px solid currentColor",
            borderRightColor: "transparent",
            animation: "oz-spin 0.8s linear infinite",
          }}
        />
      )}
      {loading && loadingLabel ? loadingLabel : children}
      {!loading && iconEnd && <Icon name={iconEnd} size="1.15em" />}
    </button>
  );
}
