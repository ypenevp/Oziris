import { Link, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import useApplyPrefs from "@/hooks/useApplyPrefs";
import PreferencesControls from "@/components/PreferencesControls";
import { theme } from "@/theme/theme";

const wrap = {
  width: "100%",
  maxWidth: theme.layout.maxWidth,
  marginInline: "auto",
  paddingInline: `max(${theme.space.lg}, env(safe-area-inset-left))`,
};

const skipLink = {
  padding: `${theme.space.md} ${theme.space.lg}`,
  background: theme.surface,
  color: theme.text,
  border: `2px solid ${theme.focus}`,
  borderRadius: theme.radius.sm,
};

const header = {
  background: theme.surface,
  borderBottom: `1px solid ${theme.border}`,
};

const headerRow = {
  ...wrap,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: theme.space.md,
  paddingBlock: theme.space.md,
};

const summary = {
  minHeight: theme.layout.tapTarget,
  display: "flex",
  alignItems: "center",
  cursor: "pointer",
  fontSize: theme.size.sm,
  fontWeight: theme.weight.medium,
};

export default function AppLayout() {
  const { t } = useTranslation();
  useApplyPrefs();

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <a className="oz-skip-link" href="#main" style={skipLink}>
        {t("common.skipToContent")}
      </a>

      <header style={header}>
        <div style={headerRow}>
          <Link
            to="/"
            style={{
              fontFamily: theme.font.display,
              fontSize: theme.size.xl,
              fontWeight: theme.weight.semibold,
              color: theme.text,
              textDecoration: "none",
            }}
          >
            {t("common.appName")}
          </Link>

          <details style={{ flexBasis: "100%" }}>
            <summary style={summary}>{t("prefs.title")}</summary>
            <div style={{ paddingBlock: theme.space.lg }}>
              <PreferencesControls />
            </div>
          </details>
        </div>
      </header>

      <main id="main" tabIndex={-1} style={{ ...wrap, flex: 1, paddingBlock: theme.space.xxl }}>
        <Outlet />
      </main>

      <footer style={{ borderTop: `1px solid ${theme.border}`, background: theme.surface }}>
        <p
          style={{
            ...wrap,
            margin: "0 auto",
            paddingBlock: theme.space.lg,
            fontSize: theme.size.sm,
            color: theme.textMuted,
          }}
        >
          {t("disclaimer")}
        </p>
      </footer>
    </div>
  );
}
