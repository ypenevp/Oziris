import { theme } from "@/theme/theme";

export const fieldStyle = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  alignContent: "start",
  gap: theme.space.sm,
  minWidth: 0,
};

export const labelStyle = {
  fontSize: theme.size.sm,
  fontWeight: theme.weight.medium,
  color: theme.text,
};

export const formStyle = {
  marginTop: "1.75rem",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "1.25rem",
};

export const twoColumnsStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(10rem, 100%), 1fr))",
  gap: "1.25rem 1rem",
};

export const linkStyle = {
  color: theme.primaryText,
  fontWeight: theme.weight.semibold,
  textUnderlineOffset: "0.2em",
};

export const altLineStyle = {
  margin: `${theme.space.xl} 0 0`,
  textAlign: "center",
  fontSize: theme.size.sm,
  color: theme.textMuted,
};
