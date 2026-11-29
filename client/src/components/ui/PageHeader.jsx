import { theme } from "@/theme/theme";

export default function PageHeader({ eyebrow, title, lead, children }) {
  return (
    <header style={{ display: "grid", gap: theme.space.sm, paddingBottom: theme.space.xl, borderBottom: `2px solid ${theme.text}`, minWidth: 0 }}>
      {eyebrow && <p style={{ margin: 0, fontSize: theme.size.sm, color: theme.textMuted }}>{eyebrow}</p>}
      <h1
        style={{
          margin: 0,
          fontFamily: theme.font.display,
          fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.6rem)",
          fontWeight: theme.weight.medium,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          textWrap: "balance",
          overflowWrap: "anywhere",
        }}
      >
        {title}
      </h1>
      {lead && <p style={{ margin: 0, maxWidth: theme.layout.textWidth, fontSize: theme.size.lg, color: theme.textMuted, textWrap: "pretty" }}>{lead}</p>}
      {children}
    </header>
  );
}
