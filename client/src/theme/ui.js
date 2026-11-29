import { theme } from "@/theme/theme";

export const pageStyle = {
  width: "100%",
  maxWidth: theme.layout.maxWidth,
  margin: "0 auto",
  padding: `${theme.space.xxl} ${theme.space.lg} ${theme.space.xxxl}`,
  display: "grid",
  gap: theme.space.xxl,
  alignContent: "start",
  minWidth: 0,
};

export const listReset = { listStyle: "none", margin: 0, padding: 0 };

export const rowStyle = {
  display: "grid",
  gap: theme.space.xs,
  padding: `${theme.space.lg} 0`,
  borderBottom: `1px solid ${theme.border}`,
  minWidth: 0,
};

export const mutedText = { margin: 0, fontSize: theme.size.sm, color: theme.textMuted };

export const inlineLink = { color: theme.primaryText, textUnderlineOffset: "0.2em" };

export const titleLink = {
  color: theme.text,
  fontWeight: theme.weight.semibold,
  textDecorationLine: "underline",
  textDecorationColor: theme.border,
  textUnderlineOffset: "0.25em",
};

export const twoColumns = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(17rem, 100%), 1fr))",
  gap: `${theme.space.xl} ${theme.space.xxl}`,
  alignItems: "start",
  minWidth: 0,
};

export const controlStyle = {
  width: "100%",
  minWidth: 0,
  minHeight: "3rem",
  padding: `0 ${theme.space.md}`,
  border: `1.5px solid ${theme.borderStrong}`,
  borderRadius: theme.radius.sm,
  background: theme.surface,
  color: theme.text,
  font: "inherit",
  fontSize: theme.size.md,
};

export const rowTitle = { fontSize: theme.size.lg, fontWeight: theme.weight.semibold, lineHeight: 1.3, overflowWrap: "anywhere" };

export const readingPage = { ...pageStyle, maxWidth: theme.layout.readingWidth };
