import { Link, NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import Logo from "@/components/Logo";
import PreferencesControls from "@/components/PreferencesControls";
import useApplyPrefs from "@/hooks/useApplyPrefs";
import { useLogout } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import useAuthStore, { selectIsAuthenticated } from "@/store/AuthStore";
import useUIStore from "@/store/UIStore";
import { theme } from "@/theme/theme";

const skipLink = {
  padding: `${theme.space.md} ${theme.space.lg}`,
  background: theme.surface,
  color: theme.text,
  border: `2px solid ${theme.focus}`,
  borderRadius: theme.radius.sm,
};

const textButton = {
  padding: 0,
  border: 0,
  background: "none",
  font: "inherit",
  fontSize: theme.size.sm,
  color: theme.primaryText,
  textDecorationLine: "underline",
  textUnderlineOffset: "0.2em",
  cursor: "pointer",
};

const footerLink = { color: theme.textMuted, textUnderlineOffset: "0.2em" };

export default function AppLayout() {
  const { t } = useTranslation();
  useApplyPrefs();

  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const { data: profile } = useProfile();
  const logout = useLogout();
  const language = useUIStore((s) => s.language);
  const setLanguage = useUIStore((s) => s.setLanguage);
  const otherLanguage = language === "bg" ? "en" : "bg";

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <a className="oz-skip-link" href="#main" style={skipLink}>
        {t("common.skipToContent")}
      </a>

      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: theme.space.lg,
          padding: `max(${theme.space.md}, env(safe-area-inset-top)) max(${theme.space.xl}, env(safe-area-inset-right)) ${theme.space.md} max(${theme.space.xl}, env(safe-area-inset-left))`,
          background: theme.surface,
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <Link to="/" style={{ textDecoration: "none" }}>
          <Logo />
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: theme.space.lg, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {isAuthenticated && (
            <nav aria-label={t("nav.main")} style={{ display: "flex", flexWrap: "wrap", gap: theme.space.md }}>
              <NavLink to="/" end style={({ isActive }) => ({ ...textButton, fontWeight: isActive ? theme.weight.semibold : theme.weight.regular })}>{t("nav.home")}</NavLink>
              <NavLink to="/profile" style={({ isActive }) => ({ ...textButton, fontWeight: isActive ? theme.weight.semibold : theme.weight.regular })}>{t("nav.profile")}</NavLink>
            </nav>
          )}
          {isAuthenticated && (
            <button type="button" onClick={() => logout.mutate()} disabled={logout.isPending} className="oz-text-btn" style={textButton}>
              {t("nav.logout")}
            </button>
          )}
          <button type="button" lang={otherLanguage} onClick={() => setLanguage(otherLanguage)} className="oz-text-btn" style={textButton}>
            {t("nav.switchLanguage")}
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1} style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Outlet />
      </main>

      <footer
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: `${theme.space.sm} ${theme.space.xl}`,
          padding: `${theme.space.lg} max(${theme.space.xl}, env(safe-area-inset-right)) max(${theme.space.lg}, env(safe-area-inset-bottom)) max(${theme.space.xl}, env(safe-area-inset-left))`,
          background: theme.surface,
          borderTop: `1px solid ${theme.border}`,
          fontSize: "0.8125rem",
          color: theme.textMuted,
        }}
      >
        <p style={{ margin: 0, maxWidth: "60ch" }}>{t("disclaimer")}</p>
        <div style={{ display: "flex", gap: theme.space.lg, flexWrap: "wrap", alignItems: "flex-start" }}>
          <Link to="/privacy" style={footerLink}>
            {t("legal.privacy")}
          </Link>
          <Link to="/terms" style={footerLink}>
            {t("legal.terms")}
          </Link>
          <details>
            <summary style={{ cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "0.2em" }}>
              {t("prefs.title")}
            </summary>
            <div style={{ paddingTop: theme.space.lg, minWidth: "min(40rem, 80vw)", fontSize: theme.size.md }}>
              <PreferencesControls />
            </div>
          </details>
        </div>
      </footer>
    </div>
  );
}
