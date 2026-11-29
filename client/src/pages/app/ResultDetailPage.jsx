import { useNavigate, useParams, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import Notice from "@/components/auth/Notice";
import Icon from "@/components/Icon";
import { DueLine } from "@/components/ObligationList";
import Button from "@/components/ui/Button";
import QueryState from "@/components/ui/QueryState";
import { useObligations, useResult, useSetObligationCompleted } from "@/hooks/useCitizen";
import { theme } from "@/theme/theme";
import { mutedText, readingPage } from "@/theme/ui";
import { formatDate } from "@/utils/dates";
import { nextOpenOccurrence } from "@/utils/obligations";
import { isSafeExternalUrl } from "@/utils/safeUrl";

const h2 = { margin: 0, fontSize: theme.size.xl, fontWeight: theme.weight.semibold, lineHeight: 1.25 };
const block = { display: "grid", gap: theme.space.md, paddingTop: theme.space.xl, borderTop: `1px solid ${theme.border}` };

function ObligationAction({ resultId, occurrenceId }) {
  const { t } = useTranslation();
  const obligations = useObligations();
  const toggle = useSetObligationCompleted();
  const exact = obligations.data?.find((i) => i.resultId === resultId && i.occurrenceId === occurrenceId);
  const next = occurrenceId ? (exact && !exact.completed ? exact : null) : nextOpenOccurrence(obligations.data, resultId);
  const lastDone = occurrenceId ? (exact?.completed ? exact : null) : (obligations.data ?? []).filter((i) => i.resultId === resultId && i.completed).at(-1);

  if ((!next || !next.completable) && !lastDone) return null;

  return (
    <div style={{ display: "grid", gap: theme.space.md, padding: theme.space.xl, border: `2px solid ${next?.overdue ? theme.danger : theme.text}`, borderRadius: theme.radius.sm }}>
      {next ? (
        <>
          <DueLine item={next} />
          <div>
            <Button icon="check" loading={toggle.isPending} onClick={() => toggle.mutate({ item: next, completed: true })}>
              {t("detail.markDone")}
            </Button>
          </div>
        </>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: theme.space.md }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: theme.space.sm, color: theme.success, fontWeight: theme.weight.semibold }}>
            <Icon name="check" /> {t("detail.allDone")}
          </span>
          <Button variant="quiet" size="sm" icon="close" loading={toggle.isPending} onClick={() => toggle.mutate({ item: lastDone, completed: false })}>
            {t("detail.undoDone")}
          </Button>
        </div>
      )}
      {toggle.isError && <Notice>{t("obligations.saveError")}</Notice>}
    </div>
  );
}

export default function ResultDetailPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const eventType = params.get("event") || undefined;
  const result = useResult(id, eventType);
  const r = result.data;
  const lang = i18n.language;
  const isObligation = r?.type === "OBLIGATION";
  const showDate = Boolean(r && !eventType && !isObligation && r.upcomingDates.length > 0);

  const goBack = () => eventType ? navigate(`/calculator?event=${encodeURIComponent(eventType)}&view=results`) : (window.history.state?.idx > 0 ? navigate(-1) : navigate("/home"));

  if (result.error?.status === 404) {
    return (
      <div style={readingPage}>
        <h1 style={{ margin: 0, fontSize: theme.size.xxl }}>{t("detail.notFound")}</h1>
        <div>
          <Button variant="secondary" icon="back" to="/">
            {t("detail.toHome")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ ...readingPage, gap: "2.25rem" }}>
      <div>
        <Button variant="quiet" size="sm" icon="back" onClick={goBack}>
          {t("common.back")}
        </Button>
      </div>
      <QueryState query={result}>
        {r && (
          <>
            <header style={{ display: "grid", gap: theme.space.md }}>
              <p style={{ margin: 0, fontSize: theme.size.md, fontWeight: theme.weight.semibold, color: isObligation ? theme.danger : theme.success }}>{t(`types.${r.type}`)}</p>
              <h1 style={{ margin: 0, fontSize: "clamp(2rem, 1.5rem + 1.8vw, 2.75rem)", fontWeight: theme.weight.semibold, lineHeight: 1.15, letterSpacing: "-0.01em" }}>{r.title}</h1>
              <p style={{ margin: 0, fontSize: theme.size.lg, lineHeight: 1.5 }}>{r.summary}</p>
            </header>

            {r.status !== "MATCH" && (
              <div style={{ display: "grid", gap: theme.space.md, padding: theme.space.xl, border: `2px solid ${r.status === "UNKNOWN" ? theme.status.unknown : theme.borderStrong}`, borderRadius: theme.radius.sm }}>
                <p style={{ margin: 0, fontWeight: theme.weight.semibold }}>{t(`detail.status.${r.status}`)}</p>
                {r.status === "UNKNOWN" && r.missingFields.length > 0 && (
                  <div>
                    <Button iconEnd="arrowRight" to={`/questions?fields=${r.missingFields.join(",")}`}>
                      {t("detail.answerMissing")}
                    </Button>
                  </div>
                )}
              </div>
            )}
            {!eventType && isObligation && r.status === "MATCH" && <ObligationAction resultId={r.id} occurrenceId={params.get("occurrence")} />}

            {(r.preparationMinutes || r.processingTime || r.benefit) && <section aria-label={t("detail.keyFacts")} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(10rem, 100%), 1fr))", gap: theme.space.xl, padding: theme.space.lg, border: `1px solid ${theme.border}` }}>
              {r.preparationMinutes && <div><Icon name="clock" style={{ color: theme.primaryText }} /><span style={mutedText}>{t("detail.preparation")}</span><div style={{ fontSize: theme.size.xl, fontWeight: theme.weight.semibold }}>{t("detail.minutes", { min: r.preparationMinutes[0], max: r.preparationMinutes[1] })}</div></div>}
              {r.processingTime && <div><Icon name="calendar" style={{ color: theme.primaryText }} /><span style={mutedText}>{t("detail.processing")}</span><div style={{ fontWeight: theme.weight.semibold }}>{r.processingTime}</div></div>}
              {r.benefit && <div><Icon name="check" style={{ color: theme.primaryText }} /><span style={mutedText}>{t("detail.benefit")}</span><div style={{ fontWeight: theme.weight.semibold }}>{r.benefit}</div></div>}
            </section>}
            {r.steps.length > 0 && (
              <section aria-labelledby="d-how" style={block}>
                <h2 id="d-how" style={h2}>
                  {isObligation ? t("detail.howObligation") : t("detail.howRight")}
                </h2>
                <ol style={{ margin: 0, paddingLeft: "1.6rem", display: "grid", gap: theme.space.md, fontSize: theme.size.md }}>
                  {r.steps.map((s) => (
                    <li key={s} style={{ paddingLeft: theme.space.xs }}>
                      {s}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {r.deadlines?.length > 0 && (
              <section aria-labelledby="d-deadlines" style={block}>
                <h2 id="d-deadlines" style={h2}>
                  {t("detail.deadlines")}
                </h2>
                <ul style={{ margin: 0, paddingLeft: "1.6rem", display: "grid", gap: theme.space.sm }}>
                  {r.deadlines.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </section>
            )}

            {r.documents.length > 0 && (
              <section aria-labelledby="d-docs" style={block}>
                <h2 id="d-docs" style={h2}>
                  {t("detail.documents")}
                </h2>
                <ul style={{ margin: 0, paddingLeft: "1.6rem", display: "grid", gap: theme.space.sm }}>
                  {r.documents.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </section>
            )}

            {(r.amount || showDate) && (
              <section aria-labelledby="d-facts" style={block}>
                <h2 id="d-facts" style={h2}>
                  {r.amount && showDate ? t("detail.factsTitle") : r.amount ? t("detail.amount") : t("detail.deadline")}
                </h2>
                {r.amount && (
                  <p style={{ margin: 0 }}>
                    {showDate && <strong>{t("detail.amount")}: </strong>}
                    {r.amount}
                  </p>
                )}
                {showDate && (
                  <p style={{ margin: 0 }}>
                    {r.amount && <strong>{t("detail.deadline")}: </strong>}
                    {formatDate(r.upcomingDates[0], lang)}
                  </p>
                )}
              </section>
            )}

            {!!r.resources?.filter((resource) => isSafeExternalUrl(resource.url)).length && <section aria-labelledby="d-resources" style={block}>
              <h2 id="d-resources" style={h2}>{t("detail.resources")}</h2>
              {r.resources.filter((resource) => isSafeExternalUrl(resource.url)).map((resource) => <Button key={resource.url} variant={resource.type === "portal" ? "primary" : "secondary"} href={resource.url} icon={resource.type === "video" ? "play" : "document"} iconEnd="external" style={{ justifyContent: "flex-start" }}>{t(`detail.resourceTypes.${resource.type}`)}</Button>)}
            </section>}
            {r.reasons.length > 0 && (
              <section aria-labelledby="d-why" style={block}>
                <h2 id="d-why" style={h2}>
                  {t("detail.why")}
                </h2>
                <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: theme.space.sm }}>
                  {r.reasons.map((reason) => (
                    <li key={reason} style={{ display: "flex", gap: theme.space.sm, alignItems: "flex-start" }}>
                      <span style={{ color: theme.success, paddingTop: "0.2em" }}>
                        <Icon name="check" />
                      </span>
                      {reason}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="d-source" style={block}>
              <h2 id="d-source" style={h2}>
                {t("detail.source")}
              </h2>
              <p style={{ margin: 0 }}>
                {[r.institution, r.legalBasis].filter(Boolean).join(" · ")}
              </p>
              {isSafeExternalUrl(r.officialUrl) && (
                <div>
                  <Button variant="secondary" href={r.officialUrl} iconEnd="external">
                    {t("detail.openOfficial", { site: new URL(r.officialUrl).hostname })}
                  </Button>
                </div>
              )}
              {r.lastVerifiedAt && <p style={mutedText}>{t("detail.verified", { date: formatDate(r.lastVerifiedAt, lang) })}</p>}
              {r.sourceMayBeStale && <p style={{ ...mutedText, color: theme.status.unknown }}>{t("detail.stale")}</p>}
            </section>
          </>
        )}
      </QueryState>
    </div>
  );
}
