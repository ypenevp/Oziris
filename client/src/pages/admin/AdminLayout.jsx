import { Navigate, NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import useRole from "@/hooks/useRole";
import { theme } from "@/theme/theme";
import { pageStyle } from "@/theme/ui";

const TABS = [
  { to: "/admin/rules", key: "rules" },
  { to: "/admin/data", key: "data" },
  { to: "/admin/users", key: "users" },
];

export default function AdminLayout() {
  const { t } = useTranslation();
  const role = useRole();
  if (role !== "ADMIN") return <Navigate to="/home" replace />;

  return (
    <div style={{ ...pageStyle, maxWidth: "64rem" }}>
      <h1 style={{ margin: 0, fontSize: theme.size.display }}>{t("admin.panel")}</h1>
      <nav aria-label={t("admin.panel")} style={{ display: "flex", flexWrap: "wrap", gap: theme.space.xs, borderBottom: `1px solid ${theme.border}` }}>
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            style={({ isActive }) => ({
              display: "inline-flex",
              alignItems: "center",
              minHeight: theme.layout.tapTarget,
              padding: `0 ${theme.space.lg}`,
              color: isActive ? theme.primaryText : theme.textMuted,
              fontWeight: theme.weight.semibold,
              textDecoration: "none",
              borderBottom: `3px solid ${isActive ? theme.primary : "transparent"}`,
              marginBottom: "-1px",
            })}
          >
            {t(`admin.tabs.${tab.key}`)}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
