import { theme } from "@/theme/theme";

export default function SectionHeading({ id, children, action }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: theme.space.md,
        paddingBottom: theme.space.sm,
        borderBottom: `1px solid ${theme.text}`,
      }}
    >
      <h2 id={id} style={{ margin: 0, fontSize: theme.size.xl, fontWeight: theme.weight.semibold, lineHeight: 1.25 }}>
        {children}
      </h2>
      {action}
    </div>
  );
}
