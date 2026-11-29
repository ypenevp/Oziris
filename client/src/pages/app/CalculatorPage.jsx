import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import Notice from "@/components/auth/Notice";
import Button from "@/components/ui/Button";
import RowLink from "@/components/ui/RowLink";
import QueryState from "@/components/ui/QueryState";
import { todayIso } from "@/utils/dates";
import { useConfirmLifeEvent, useSimulation } from "@/hooks/useCitizen";
import { LIFE_EVENTS } from "@/services/citizen";
import { theme } from "@/theme/theme";
import { controlStyle, listReset, pageStyle, rowTitle, twoColumns } from "@/theme/ui";
import { apiErrorMessage } from "@/utils/apiErrors";

function ResultGroup({ title, items, color }) {
  const { t } = useTranslation();
  return <section style={{ minWidth: 0 }}><h2 style={{ fontSize: theme.size.xl, margin: 0, paddingBottom: theme.space.md, color, borderBottom: `3px solid ${color}` }}>{title}</h2>{items.length ? <ul style={listReset}>{items.map((item) => <li key={item.id} style={{ borderBottom: `1px solid ${theme.border}` }}><RowLink to={`/results/${item.id}?event=${encodeURIComponent(item.eventType ?? "")}`}><span style={rowTitle}>{item.title}</span></RowLink></li>)}</ul> : <p style={{ color: theme.textMuted }}>{t("calculator.none")}</p>}</section>;
}

export default function CalculatorPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const eventType = params.get("event") ?? "";
  const showingResults = params.get("view") === "results";
  const [confirming, setConfirming] = useState(false);
  const [requestId, setRequestId] = useState(null);
  const [occurredAt, setOccurredAt] = useState(todayIso);
  const simulate = useSimulation(eventType, showingResults && LIFE_EVENTS.some((event) => event.id === eventType));
  const confirm = useConfirmLifeEvent();
  const selected = LIFE_EVENTS.find((event) => event.id === eventType);
  const filtered = LIFE_EVENTS.filter((event) => `${t(`events.${event.id}.title`)} ${t(`events.${event.id}.keywords`)}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  const result = showingResults && simulate.data?.eventType === eventType ? simulate.data : null;
  const rights = (result?.items ?? []).filter((item) => item.type !== "OBLIGATION").map((item) => ({ ...item, eventType }));
  const obligations = (result?.items ?? []).filter((item) => item.type === "OBLIGATION").map((item) => ({ ...item, eventType }));

  const choose = (id) => { setConfirming(false); setParams({ event: id }, { replace: true }); };
  const restart = () => { setSearch(""); setConfirming(false); confirm.reset(); setParams({}, { replace: true }); };
  const submit = (event) => { event.preventDefault(); if (selected) setParams({ event: eventType, view: "results" }); };
  const apply = () => confirm.mutate({ eventType, requestId, occurredAt: selected?.needsDate ? occurredAt : undefined }, { onSuccess: () => navigate("/home", { state: { notice: "calculator.applied" } }) });

  return <div style={{ ...pageStyle, maxWidth: result ? theme.layout.maxWidth : "48rem" }}>
    <h1 style={{ margin: 0, fontSize: theme.size.display }}>{t("nav.calculator")}</h1>
    {showingResults && selected && !result ? <QueryState query={simulate} /> : !result ? <form onSubmit={submit} style={{ display: "grid", gap: theme.space.xl }}>
      <label htmlFor="event-search" style={{ fontSize: theme.size.xl, fontWeight: theme.weight.semibold }}>{t("calculator.eventTitle")}</label>
      <div style={{ ...controlStyle, display: "flex", alignItems: "center", gap: theme.space.md }}><Icon name="search" style={{ color: theme.primaryText }} /><input id="event-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("calculator.search")} style={{ flex: "1 1 0", width: 0, minWidth: 0, border: 0, outlineOffset: "3px", minHeight: theme.layout.tapTarget, background: theme.surface, color: theme.text, font: "inherit" }} /></div>
      <div role="radiogroup" aria-label={t("calculator.eventTitle")} style={{ display: "grid", gap: theme.space.xs }}>
        {filtered.map((event) => <label key={event.id} className="oz-row" style={{ display: "flex", alignItems: "center", gap: theme.space.md, padding: theme.space.md, borderBottom: `1px solid ${theme.border}`, borderLeft: `4px solid ${eventType === event.id ? theme.primary : "transparent"}`, background: eventType === event.id ? theme.surfaceSunken : theme.surface, cursor: "pointer", minHeight: "4rem" }}><input type="radio" name="eventType" checked={eventType === event.id} onChange={() => choose(event.id)} style={{ width: "1.25rem", height: "1.25rem", accentColor: theme.primary, flexShrink: 0 }} /><Icon name={event.icon} size="1.5em" style={{ color: theme.primaryText }} /><span style={{ flex: 1, fontWeight: theme.weight.semibold }}>{t(`events.${event.id}.title`)}</span><Icon name={eventType === event.id ? "check" : "chevronRight"} style={{ color: theme.primaryText }} /></label>)}
        {!filtered.length && <p style={{ color: theme.textMuted }}>{t("calculator.noEvents")}</p>}
      </div>
      {simulate.isError && <Notice>{apiErrorMessage(simulate.error, t)}</Notice>}
      <Button type="submit" disabled={!selected} loading={showingResults && simulate.isPending} iconEnd="arrowRight" fullWidth>{t("calculator.showResults")}</Button>
    </form> : <>
      <div><Button variant="quiet" size="sm" icon="back" onClick={restart}>{t("calculator.otherEvent")}</Button></div>
      <div style={{ display: "flex", alignItems: "center", gap: theme.space.lg, borderLeft: `5px solid ${theme.primary}`, padding: theme.space.lg, background: theme.surfaceSunken }}><Icon name={selected.icon} size="2em" style={{ color: theme.primaryText }} /><h2 style={{ margin: 0, fontSize: theme.size.xxl }}>{t(`events.${eventType}.title`)}</h2></div>
      <div style={twoColumns}><ResultGroup title={t("calculator.newRights")} items={rights} color={theme.primaryText} /><ResultGroup title={t("calculator.newObligations")} items={obligations} color={theme.danger} /></div>
      {!!result.removed.length && <section><h2 style={{ fontSize: theme.size.xl }}>{t("calculator.removedTitle")}</h2><ul>{result.removed.map((item) => <li key={item.id}>{item.title}</li>)}</ul></section>}
      {!result.changed ? <Notice variant="success">{t("calculator.alreadyApplied")}</Notice> : <section style={{ display: "grid", gap: theme.space.lg, paddingTop: theme.space.xl, borderTop: `1px solid ${theme.border}` }}>
        {!confirming ? <div><Button icon="check" onClick={() => { setConfirming(true); setOccurredAt(todayIso()); setRequestId(crypto.randomUUID()); }}>{t(`events.${eventType}.action`)}</Button></div> : <div style={{ display: "grid", gap: theme.space.md }}><h2 style={{ fontSize: theme.size.xl, margin: 0 }}>{t("calculator.confirmTitle")}</h2><p style={{ margin: 0 }}>{t("calculator.confirmLead")}</p>{selected?.needsDate && <div style={{ display: "grid", gap: theme.space.xs, maxWidth: "20rem" }}><label htmlFor="occurred-at">{t(`events.${eventType}.dateLabel`)}</label><input type="date" id="occurred-at" value={occurredAt} max={todayIso()} onChange={(event) => setOccurredAt(event.target.value)} style={controlStyle} /></div>}<div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.md }}><Button icon="check" loading={confirm.isPending} disabled={selected?.needsDate && (!occurredAt || occurredAt > todayIso())} onClick={apply}>{t("calculator.confirm")}</Button><Button variant="secondary" onClick={() => setConfirming(false)} disabled={confirm.isPending}>{t("common.cancel")}</Button></div>{confirm.isError && <Notice>{apiErrorMessage(confirm.error, t)}</Notice>}</div>}
      </section>}
    </>}
  </div>;
}
