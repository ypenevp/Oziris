import { Outlet } from "react-router";
import { theme } from "@/theme/theme";

export default function AuthLayout() {
  return (
    <div style={{ flex: 1, display: "flex", justifyContent: "center", padding: `clamp(2rem, 6vw, 5rem) ${theme.space.lg} 4rem`, background: theme.surface }}>
      <div style={{ width: "100%", maxWidth: "36rem", minWidth: 0 }}>
        <Outlet />
      </div>
    </div>
  );
}
