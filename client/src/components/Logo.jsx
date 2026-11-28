import { theme } from "@/theme/theme";

const EYE = "M2.5 12C8.5 1.7 23.5 1.7 29.5 12C23.5 22.3 8.5 22.3 2.5 12Z";

function LogoMark({ size = "1.6em" }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false" style={{ display: "block", flex: "none" }}>
      <g fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={EYE} stroke={theme.text} />
        <circle cx="16" cy="12" r="4.6" stroke={theme.primary} />
        <path d="M16 19.7V26.6M20.6 19.4C21 23 23 25.2 26.4 26.4" stroke={theme.text} />
      </g>
      <circle cx="16" cy="12" r="1.9" fill={theme.primary} />
    </svg>
  );
}

export default function Logo() {
  return (
    <span
      translate="no"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: theme.space.sm,
        fontFamily: theme.font.display,
        fontSize: theme.size.xl,
        fontWeight: theme.weight.semibold,
        letterSpacing: "-0.01em",
        color: theme.text,
      }}
    >
      <LogoMark />
      Oziris
    </span>
  );
}
