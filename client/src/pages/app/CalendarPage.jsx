import { useState } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import ObligationList from "@/components/ObligationList";
import ReminderSettings from "@/components/ReminderSettings";
import Button from "@/components/ui/Button";
import QueryState from "@/components/ui/QueryState";
import { useObligations } from "@/hooks/useCitizen";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { theme } from "@/theme/theme";
import { pageStyle } from "@/theme/ui";
import { formatDate, formatMonth, monthKey, todayIso } from "@/utils/dates";
import { calendarDays, moveMonth } from "@/utils/calendar";

export default function CalendarPage() {
  const { t, i18n } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [googleUnavailable, setGoogleUnavailable] = useState(false);
  const wide = useMediaQuery("(min-width: 65em)");
  const small = !useMediaQuery("(min-width: 43em)");
  const today = todayIso();
  const requested = params.get("month");
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(requested ?? "") && Number(requested.slice(0, 4)) >= 1900 && Number(requested.slice(0, 4)) <= 2100 ? requested : monthKey(today);
  const day = params.get("day");
  const dates = calendarDays(month);
  const selected = dates.includes(day) ? day : month === monthKey(today) ? today : `${month}-01`;
  const mode = params.get("view") === "list" ? "list" : "month";
  const obligations = useObligations(mode === "month" ? { from: dates[0], to: dates.at(-1) } : undefined);
  const entries = (obligations.data ?? []).filter((item) => item.dueDate && !item.completed);
  const dayItems = entries.filter((item) => item.dueDate === selected);
  const groups = entries.reduce((acc, item) => { (acc[monthKey(item.dueDate)] ??= []).push(item); return acc; }, {});
  const update = (values) => setParams({ month, day: selected, view: mode, ...values });
  const changeMonth = (direction) => { const next = moveMonth(month, direction); update({ month: next, day: `${next}-01` }); };
  const locale = i18n.language;

  return (
    <div style={pageStyle}>
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: theme.space.md }}>
        <h1 style={{ margin: 0, fontSize: theme.size.display, fontWeight: theme.weight.semibold }}>{t("calendar.title")}</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.xs }}><Button variant={mode === "month" ? "primary" : "secondary"} size="sm" onClick={() => update({ view: "month" })} aria-pressed={mode === "month"}>{t("calendar.monthView")}</Button><Button variant={mode === "list" ? "primary" : "secondary"} size="sm" onClick={() => update({ view: "list" })} aria-pressed={mode === "list"}>{t("calendar.allDeadlines")}</Button></div>
      </header>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: theme.space.md }}><Button variant="secondary" size="sm" icon="calendar" onClick={() => setGoogleUnavailable(true)}>{t("calendar.google")}</Button>{googleUnavailable && <span role="status" style={{ color: theme.textMuted, fontSize: theme.size.sm }}>{t("calendar.googleUnavailable")}</span>}</div>
      <ReminderSettings />
      <QueryState query={obligations} errorMessages={{ 400: "home.onlyBulgarian" }}>
        {mode === "month" ? <div style={{ display: "grid", gridTemplateColumns: wide ? "minmax(0, 1fr) minmax(15rem, .38fr)" : "minmax(0, 1fr)", gap: theme.space.xl, alignItems: "start" }}>
          <section style={{ border: `1px solid ${theme.border}`, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: theme.space.sm, padding: theme.space.md, borderBottom: `1px solid ${theme.border}` }}>
              <h2 style={{ margin: 0, fontSize: theme.size.xl, flex: "1 1 9rem", textTransform: "capitalize" }}>{formatMonth(month, locale)}</h2>
              <Button variant="quiet" icon="chevronLeft" label={t("calendar.previous")} size="sm" onClick={() => changeMonth(-1)} disabled={month === "1900-01"} /><Button variant="quiet" icon="chevronRight" label={t("calendar.next")} size="sm" onClick={() => changeMonth(1)} disabled={month === "2100-12"} /><Button variant="secondary" size="sm" onClick={() => update({ month: monthKey(today), day: today })}>{t("calendar.today")}</Button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}>
              {Array.from({ length: 7 }, (_, index) => <div key={index} style={{ textAlign: "center", fontSize: theme.size.sm, padding: theme.space.sm, color: theme.textMuted, borderBottom: `1px solid ${theme.border}` }}>{formatDate(`2026-11-${String(23 + index).padStart(2, "0")}`, locale, { weekday: "short" })}</div>)}
              {dates.map((date, index) => {
                const events = entries.filter((item) => item.dueDate === date);
                const active = date === selected;
                return <button key={date} type="button" aria-label={t("calendar.dayLabel", { date: formatDate(date, locale), count: events.length })} aria-pressed={active} aria-current={date === today ? "date" : undefined} onClick={() => update({ day: date })} style={{ minWidth: 0, height: small ? "4rem" : "7rem", padding: theme.space.xs, display: "flex", flexDirection: "column", alignItems: small ? "center" : "stretch", gap: theme.space.xs, overflow: "hidden", border: 0, borderRight: index % 7 === 6 ? 0 : `1px solid ${theme.border}`, borderBottom: `1px solid ${theme.border}`, boxShadow: active ? `inset 0 0 0 2px ${theme.primary}` : "none", background: monthKey(date) === month ? theme.surface : theme.surfaceSunken, color: theme.text, font: "inherit", cursor: "pointer", textAlign: "left" }}>
                  <span style={{ alignSelf: small ? "center" : "flex-start", display: "grid", placeItems: "center", minWidth: "1.8rem", height: "1.8rem", borderRadius: theme.radius.pill, fontSize: theme.size.sm, fontWeight: theme.weight.semibold, background: date === today ? theme.primary : "transparent", color: date === today ? theme.onPrimary : monthKey(date) === month ? theme.text : theme.textMuted }}>{Number(date.slice(8))}</span>
                  {small ? events.length > 0 && <span style={{ fontSize: "0.75rem", color: theme.danger, fontWeight: theme.weight.semibold }}>● {events.length}</span> : <>{events.slice(0, 2).map((event) => <span key={event.occurrenceId} style={{ display: "block", borderLeft: `3px solid ${theme.danger}`, color: theme.danger, paddingLeft: theme.space.xs, fontSize: "0.78rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.title}</span>)}{events.length > 2 && <span style={{ fontSize: "0.78rem", color: theme.textMuted }}>{t("calendar.more", { count: events.length - 2 })}</span>}</>}
                </button>;
              })}
            </div>
          </section>
          <section style={{ borderTop: `3px solid ${theme.primary}`, paddingTop: theme.space.lg, minWidth: 0 }}><h2 style={{ margin: 0, fontSize: theme.size.xl }}>{formatDate(selected, locale, { day: "numeric", month: "long" })}</h2><ObligationList items={dayItems} />{!dayItems.length && <p style={{ color: theme.textMuted }}>{t("calendar.dayEmpty")}</p>}</section>
        </div> : <div style={{ display: "grid", gap: theme.space.xl }}>{!entries.length && <p>{t("calendar.empty")}</p>}{Object.keys(groups).sort().map((key) => <section key={key}><h2 style={{ fontSize: theme.size.xl, margin: 0, paddingBottom: theme.space.sm, borderBottom: `2px solid ${theme.primary}`, textTransform: "capitalize" }}>{formatMonth(key, locale)}</h2><ObligationList items={groups[key]} /></section>)}</div>}
      </QueryState>
    </div>
  );
}
