import { Outlet } from "react-router";
import BrandPanel from "@/components/auth/BrandPanel";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { theme } from "@/theme/theme";

export default function AuthLayout() {
  const isWide = useMediaQuery("(min-width: 60em)");
  const isNarrow = useMediaQuery("(max-width: 32.5em)");

  return (
    <div
      style={{
        flex: 1,
        display: "grid",
        gridTemplateColumns: isWide ? "minmax(0, 1.05fr) minmax(0, 1fr)" : "minmax(0, 1fr)",
        background: theme.bg,
      }}
    >
      {isWide && <BrandPanel />}
      <div
        style={{
          minWidth: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: isNarrow ? "stretch" : isWide ? "center" : "flex-start",
          padding: isNarrow ? 0 : isWide ? theme.space.xxxl : `${theme.space.xl} ${theme.space.lg} 2.5rem`,
        }}
      >
        <div
          style={{
            minWidth: 0,
            width: "100%",
            maxWidth: isNarrow ? "none" : "27rem",
            padding: isNarrow ? `1.75rem ${theme.space.lg} 2.5rem` : isWide ? "2.5rem 2.25rem" : `${theme.space.xxl} ${theme.space.xl}`,
            background: theme.surface,
            border: isNarrow ? 0 : `1px solid ${theme.border}`,
            borderRadius: isNarrow ? 0 : theme.radius.lg,
          }}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
}
