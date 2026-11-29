import { Link, NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import CompletionFeedback from "@/components/CompletionFeedback";
import Logo from "@/components/Logo";
import Button from "@/components/ui/Button";
import { ADMIN_ITEM, NAV_ITEMS } from "@/components/navItems";
import useRole from "@/hooks/useRole";
import useIdleLogout from "@/hooks/useIdleLogout";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useProfile } from "@/hooks/useProfile";
import useAuthStore, { selectIsAuthenticated } from "@/store/AuthStore";
import { theme } from "@/theme/theme";

function Navigation({ wide }) {
  const { t } = useTranslation();
  const role = useRole();
  const items = role === "ADMIN" ? [...NAV_ITEMS, ADMIN_ITEM] : NAV_ITEMS;
  return (
    <nav aria-label={t("nav.main")} style={{ display: "flex", alignSelf: "stretch", gap: wide ? theme.space.xxl : theme.space.md, order: wide ? 0 : 2, flex: wide ? "0 1 auto" : "1 1 100%", justifyContent: wide ? "flex-start" : "space-between", flexWrap: "wrap" }}>
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} style={({ isActive }) => ({ display: "flex", alignItems: "center", minHeight: theme.layout.tapTarget, padding: `0 ${theme.space.xs}`, color: isActive ? theme.primaryText : theme.textMuted, textDecoration: "none", fontSize: theme.size.sm, fontWeight: theme.weight.semibold, borderBottom: `3px solid ${isActive ? theme.primary : "transparent"}` })}>
          {t(wide ? `nav.${item.key}` : `nav.${item.key}Short`, { defaultValue: t(`nav.${item.key}`) })}
        </NavLink>
      ))}
    </nav>
  );
}

export default function AppLayout() {
  const { t } = useTranslation();
  const authenticated = useAuthStore(selectIsAuthenticated);
  const account = useProfile();
  const wide = useMediaQuery("(min-width: 56em)");
  useIdleLogout(authenticated);
  const initials = [account.data?.firstName, account.data?.lastName].filter(Boolean).map((name) => name[0].toUpperCase()).join("");

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: theme.surface, fontSize: theme.size.md }}>
      <a className="oz-skip-link" href="#main" style={{ padding: theme.space.lg, background: theme.surface, color: theme.text }}>{t("common.skipToContent")}</a>
      <header style={{ borderBottom: `1px solid ${theme.border}`, background: theme.surface }}>
        <div style={{ display: "flex", flexWrap: wide || !authenticated ? "nowrap" : "wrap", alignItems: "center", gap: wide ? theme.space.xxl : theme.space.sm, minHeight: "5rem", padding: `0 ${wide ? theme.space.xxl : theme.space.lg}` }}>
          <Link to={authenticated ? "/home" : "/"} style={{ textDecoration: "none", marginRight: wide ? 0 : "auto" }}><Logo /></Link>
          {authenticated && <Navigation wide={wide} />}
          <div style={{ display: "flex", alignItems: "center", gap: theme.space.sm, marginLeft: "auto" }}>
            {!authenticated && (
              <>
                <NavLink to="/login" className="oz-btn" style={{ display: "inline-flex", alignItems: "center", minHeight: "2.875rem", padding: `0 ${wide ? theme.space.md : theme.space.sm}`, borderRadius: theme.radius.sm, color: theme.primaryText, fontWeight: theme.weight.semibold, textDecorationLine: "none" }}>
                  {t("nav.login")}
                </NavLink>
                <Button variant="secondary" size="sm" to="/register">
                  {t("nav.register")}
                </Button>
              </>
            )}
            {authenticated && <NavLink to="/profile" className="oz-avatar" aria-label={t("nav.toProfile")} title={t("nav.toProfile")} style={({ isActive }) => ({ position: "relative", width: "3.5rem", height: "3.5rem", display: "grid", placeItems: "center", borderRadius: theme.radius.pill, background: theme.primary, color: theme.onPrimary, textDecoration: "none", fontSize: theme.size.lg, fontWeight: theme.weight.semibold, outlineOffset: "3px", border: isActive ? `2px solid ${theme.text}` : "2px solid transparent" })}><span>{initials || "–"}</span><span className="oz-avatar-tooltip">{t("nav.toProfile")}</span></NavLink>}
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}><Outlet /></main>
      {authenticated && <CompletionFeedback />}
    </div>
  );
}
