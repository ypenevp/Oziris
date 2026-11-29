import { useState } from "react";
import { useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { formatDate, daysUntil } from "@/utils/dates";
import Notice from "@/components/auth/Notice";
import ObligationList from "@/components/ObligationList";
import Button from "@/components/ui/Button";
import QueryState from "@/components/ui/QueryState";
import RowLink from "@/components/ui/RowLink";
import { useObligations, useResults } from "@/hooks/useCitizen";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useProfile } from "@/hooks/useProfile";
import { theme } from "@/theme/theme";
import { listReset, pageStyle, rowTitle } from "@/theme/ui";
import { splitObligations } from "@/utils/obligations";

const sectionTitle = { margin: 0, paddingBottom: theme.space.md, borderBottom: `2px solid ${theme.text}`, fontSize: theme.size.xxl, fontWeight: theme.weight.semibold, lineHeight: 1.2 };

function MissingInfo({ missing }) {
  const { t } = useTranslation();
  if (!missing.length) return null;
  return (
    <section aria-labelledby="missing-title" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: theme.space.lg, padding: theme.space.xl, border: `2px solid ${theme.primary}`, borderRadius: theme.radius.sm }}>
      <div style={{ display: "grid", gap: theme.space.xs, flex: "1 1 22rem" }}>
        <h2 id="missing-title" style={{ margin: 0, fontSize: theme.size.lg, fontWeight: theme.weight.semibold }}>
          {t("home.missingTitle", { count: missing.length })}
        </h2>
        
      </div>
      <Button iconEnd="arrowRight" to={`/questions?fields=${missing.join(",")}`}>
        {t("home.missingAction")}
      </Button>
    </section>
  );
}

const HOME_LIMIT = 10;

function ShowAllButton({ total, expanded, onToggle }) {
  const { t } = useTranslation();
  if (total <= HOME_LIMIT) return null;
  return (
    <div style={{ paddingTop: theme.space.md }}>
      <Button variant="secondary" size="sm" iconEnd={expanded ? undefined : "chevronRight"} aria-expanded={expanded} onClick={onToggle}>
        {expanded ? t("home.showLess") : t("home.showAll", { count: total })}
      </Button>
    </div>
  );
}

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const account = useProfile();
  const results = useResults({});
  const obligations = useObligations();
  const isWide = useMediaQuery("(min-width: 55em)");

  const items = results.data?.items ?? [];
  const rights = items.filter((i) => i.type !== "OBLIGATION" && i.status === "MATCH");
  const unknown = items.filter((i) => i.status === "UNKNOWN" && i.missingFields.length > 0);
  const missing = [...new Set(unknown.flatMap((i) => i.missingFields))];
  const { open, done } = splitObligations(obligations.data?.filter((item) => item.type === "OBLIGATION"));
  const firstName = account.data?.firstName;
  const next = open.find((item) => item.dueDate);
  const [showAllRights, setShowAllRights] = useState(false);
  const [showAllObligations, setShowAllObligations] = useState(false);
  const visibleRights = showAllRights ? rights : rights.slice(0, HOME_LIMIT);
  const visibleObligations = showAllObligations ? open : open.slice(0, HOME_LIMIT);
  const remaining = next ? daysUntil(next.dueDate) : null;

  return (
    <div style={{ ...pageStyle, maxWidth: "78rem", gap: "2.5rem" }}>
      <header style={{ display: "grid", gap: theme.space.sm }}>
        <h1 style={{ margin: 0, fontSize: "clamp(2.1rem, 1.6rem + 1.8vw, 3rem)", fontWeight: theme.weight.semibold, lineHeight: 1.15, letterSpacing: "-0.015em" }}>
          {firstName ? t("home.greeting", { name: firstName }) : t("home.greetingNoName")}
        </h1>
        
      </header>

      {location.state?.notice && <Notice variant="success">{t(location.state.notice)}</Notice>}
      {next && <section style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: theme.space.xl, padding: theme.space.xl, border: `1px solid ${theme.border}`, borderLeft: `5px solid ${theme.danger}` }}>
        <div style={{ color: theme.danger, minWidth: "5.5rem", borderRight: `1px solid ${theme.border}`, paddingRight: theme.space.xl }}><span style={{ display: "block", fontSize: "3rem", fontWeight: theme.weight.semibold, lineHeight: 1 }}>{Number(next.dueDate.slice(8))}</span><span>{formatDate(next.dueDate, i18n.language, { month: "long" })}</span></div>
        <div style={{ flex: "1 1 16rem", minWidth: 0 }}><span style={{ fontSize: theme.size.sm, color: theme.danger, fontWeight: theme.weight.semibold }}>{t("home.nextDeadline")}</span><h2 style={{ fontSize: theme.size.xl, margin: `${theme.space.xs} 0` }}>{next.title}</h2><span style={{ color: theme.textMuted }}>{remaining < 0 ? t("status.OVERDUE") : remaining === 0 ? t("calendar.today") : t("home.daysLeft", { count: remaining })}</span></div>
        <Button to={`/results/${next.resultId}?occurrence=${encodeURIComponent(next.occurrenceId)}`} iconEnd="chevronRight">{t("home.openDeadline")}</Button>
      </section>}
      <MissingInfo missing={missing} />

      <div style={{ display: "grid", gridTemplateColumns: isWide ? "minmax(0, 1fr) minmax(0, 1fr)" : "minmax(0, 1fr)", gap: "3rem 4rem", alignItems: "start" }}>
        <section aria-labelledby="rights-title" style={{ display: "grid", gap: theme.space.sm }}>
          <h2 id="rights-title" style={{ ...sectionTitle, color: theme.primaryText, borderColor: theme.primary }}>
            {t("home.rightsTitle")} <span style={{ color: theme.textMuted, fontWeight: theme.weight.regular }}>({rights.length})</span>
          </h2>
          <QueryState query={results} isEmpty={rights.length === 0} empty={t("home.rightsEmpty")} errorMessages={{ 400: "home.onlyBulgarian" }}>
            <ul style={listReset}>
              {visibleRights.map((r) => (
                <li key={r.id} style={{ borderBottom: `1px solid ${theme.border}` }}>
                  <RowLink to={`/results/${r.id}`}>
                    <span style={rowTitle}>{r.title}</span>
                    {r.institution && <span style={{ fontSize: theme.size.sm, color: theme.textMuted }}>{r.institution}</span>}
                  </RowLink>
                </li>
              ))}
            </ul>
            <ShowAllButton total={rights.length} expanded={showAllRights} onToggle={() => setShowAllRights((v) => !v)} />
          </QueryState>
        </section>

        <section aria-labelledby="obligations-title" style={{ display: "grid", gap: theme.space.sm }}>
          <h2 id="obligations-title" style={{ ...sectionTitle, color: theme.danger, borderColor: theme.danger }}>
            {t("home.obligationsTitle")} <span style={{ color: theme.textMuted, fontWeight: theme.weight.regular }}>({open.length})</span>
          </h2>
          <QueryState query={obligations} isEmpty={open.length === 0 && done.length === 0} empty={t("home.obligationsEmpty")} errorMessages={{ 400: "home.onlyBulgarian" }}>
            <ObligationList items={visibleObligations} />
            <ShowAllButton total={open.length} expanded={showAllObligations} onToggle={() => setShowAllObligations((v) => !v)} />
            {done.length > 0 && (
              <details style={{ paddingTop: theme.space.lg }}><summary style={{ cursor: "pointer", color: theme.primaryText }}>{t("home.doneTitle", { count: done.length })}</summary><ObligationList items={done} /></details>
            )}
          </QueryState>
        </section>
      </div>
    </div>
  );
}
