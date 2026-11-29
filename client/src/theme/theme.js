const color = (name) => `var(--color-${name})`;

export const theme = {
  bg: color("bg"),
  surface: color("surface"),
  surfaceSunken: color("surface-sunken"),
  text: color("text"),
  textMuted: color("text-muted"),
  border: color("border"),
  borderStrong: color("border-strong"),

  primary: color("primary"),
  primaryText: color("primary-text"),
  onPrimary: color("on-primary"),
  focus: color("focus"),

  danger: color("danger"),
  dangerBg: color("danger-bg"),
  success: color("success"),
  successBg: color("success-bg"),

  status: {
    applicable: color("status-applicable"),
    applicableBg: color("status-applicable-bg"),
    unknown: color("status-unknown"),
    unknownBg: color("status-unknown-bg"),
    notApplicable: color("status-not-applicable"),
    notApplicableBg: color("status-not-applicable-bg"),
  },

  font: {
    text: "var(--font-text)",
    display: "var(--font-display)",
  },
  weight: {
    regular: 400,
    medium: 500,
    semibold: 600,
  },
  size: {
    sm: "1.0625rem",
    md: "1.25rem",
    lg: "1.4375rem",
    xl: "1.75rem",
    xxl: "2.25rem",
    display: "clamp(2rem, 1.4rem + 2.5vw, 3rem)",
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
  },

  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
    xxl: "2rem",
    xxxl: "3rem",
  },

  radius: {
    sm: "0.75rem",
    md: "1rem",
    lg: "1.5rem",
    pill: "999px",
  },

  shadow: {
    card: "var(--shadow-card)",
  },

  layout: {
    maxWidth: "72rem",
    textWidth: "60ch",
    readingWidth: "50rem",
    tapTarget: "3.25rem",
  },
};

export const srOnly = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};
