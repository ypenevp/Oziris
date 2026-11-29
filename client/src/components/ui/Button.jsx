import { Link } from "react-router";
import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

const VARIANTS = {
  primary: { background: theme.primary, color: theme.onPrimary, border: `1.5px solid ${theme.primary}` },
  secondary: { background: theme.surface, color: theme.primaryText, border: `1.5px solid ${theme.primary}` },
  quiet: { background: theme.surface, color: theme.text, border: `1.5px solid ${theme.borderStrong}` },
  danger: { background: theme.danger, color: theme.surface, border: `1.5px solid ${theme.danger}` },
  dangerQuiet: { background: theme.surface, color: theme.danger, border: `1.5px solid ${theme.danger}` },
};

const SIZES = {
  md: { minHeight: theme.layout.tapTarget, padding: `0 ${theme.space.xl}`, fontSize: theme.size.md },
  sm: { minHeight: "2.875rem", padding: `0 ${theme.space.lg}`, fontSize: theme.size.sm },
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  iconEnd,
  label,
  to,
  href,
  type = "button",
  onClick,
  loading = false,
  disabled = false,
  fullWidth = false,
  style: extra,
  ...rest
}) {
  const iconOnly = !children && Boolean(icon);
  const style = {
    ...VARIANTS[variant],
    ...SIZES[size],
    ...(iconOnly ? { width: SIZES[size].minHeight, padding: 0 } : {}),
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space.sm,
    width: fullWidth ? "100%" : iconOnly ? SIZES[size].minHeight : "auto",
    borderRadius: theme.radius.sm,
    font: "inherit",
    fontSize: SIZES[size].fontSize,
    fontWeight: theme.weight.semibold,
    lineHeight: 1.2,
    textAlign: "center",
    textDecoration: "none",
    whiteSpace: "normal",
    cursor: loading ? "progress" : disabled ? "not-allowed" : "pointer",
    opacity: disabled && !loading ? 0.55 : 1,
    flex: "0 1 auto",
    minWidth: 0,
    ...extra,
  };

  const content = (
    <>
      {loading ? (
        <span aria-hidden="true" style={{ width: "1.1em", height: "1.1em", borderRadius: "50%", border: "2px solid currentColor", borderRightColor: "transparent", animation: "oz-spin 0.8s linear infinite", flex: "none" }} />
      ) : (
        icon && <Icon name={icon} size="1.15em" />
      )}
      {children}
      {iconEnd && <Icon name={iconEnd} size="1.15em" />}
    </>
  );

  const a11y = iconOnly ? { "aria-label": label, title: label } : {};

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="oz-btn" style={style} {...a11y} {...rest}>
        {content}
      </a>
    );
  }

  if (to) {
    return (
      <Link to={to} className="oz-btn" style={style} {...a11y} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} aria-busy={loading || undefined} className="oz-btn" style={style} {...a11y} {...rest}>
      {content}
    </button>
  );
}
