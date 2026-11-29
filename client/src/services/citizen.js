import { ApiError } from "@/services/apiClient";
import { getCalendarEvents, getEligibility, setCalendarEventCompleted, simulate } from "@/services/eligibilityApi";
import { getCitizenProfile, updateCitizenProfile } from "@/services/profileApi";
import useAuthStore from "@/store/AuthStore";
import useLocalCompletionStore from "@/store/LocalCompletionStore";
import { todayIso } from "@/utils/dates";
import { dedupeBy, normalizeTitle } from "@/utils/dedupe";
import { findLifeEvent } from "@/utils/lifeEvents";
import { editableFromProfile, missingProfileFields } from "@/utils/profileFields";
import { tokenClaims } from "@/utils/token";

export { getCitizenProfile, createCitizenProfile, updateCitizenProfile, getRegions } from "@/services/profileApi";
export { LIFE_EVENTS } from "@/utils/lifeEvents";

const STATUS = { MATCHED: "MATCH", INSUFFICIENT_DATA: "UNKNOWN", NOT_MATCHED: "NO_MATCH" };

function toSummary(rule, status, missingFields, sourceMayBeStale) {
  const d = rule.rule;
  return {
    id: String(rule.id),
    type: d.type,
    title: d.title,
    summary: d.description ?? "",
    status: STATUS[status] ?? "UNKNOWN",
    missingFields: missingProfileFields(missingFields),
    institution: d.institution ?? "",
    legalBasis: d.legalBasis ?? "",
    officialUrl: rule.sourceUrl ?? null,
    sourceTitle: rule.sourceTitle ?? null,
    lastVerifiedAt: rule.lastCheckedAt ? rule.lastCheckedAt.slice(0, 10) : null,
    sourceMayBeStale: Boolean(sourceMayBeStale),
  };
}

const fromEligibility = (item) => toSummary(item.rule, item.status, item.missingFields, item.sourceMayBeStale);

const STATUS_RANK = { MATCH: 0, UNKNOWN: 1, NO_MATCH: 2 };
function isBetterResult(a, b) {
  if (STATUS_RANK[a.status] !== STATUS_RANK[b.status]) return STATUS_RANK[a.status] < STATUS_RANK[b.status];
  if ((a.lastVerifiedAt ?? "") !== (b.lastVerifiedAt ?? "")) return (a.lastVerifiedAt ?? "") > (b.lastVerifiedAt ?? "");
  return Number(a.id) > Number(b.id);
}

const dedupeResults = (items) => dedupeBy(items, (r) => `${r.type}|${normalizeTitle(r.title)}`, isBetterResult);

const currentUserId = () => tokenClaims(useAuthStore.getState().accessToken)?.sub ?? "anonymous";

function toObligation(event, today) {
  return {
    occurrenceId: event.id,
    resultId: String(event.ruleId),
    type: event.type,
    title: event.title,
    description: event.description,
    dueDate: event.dueDate,
    completed: event.completed,
    overdue: !event.completed && event.dueDate < today,
    completable: true,
  };
}

export async function getResults({ type, status } = {}, { signal } = {}) {
  const items = dedupeResults((await getEligibility({ signal })).map(fromEligibility));
  return { items: items.filter((r) => (!type || r.type === type) && (!status || r.status === status)) };
}

function lifeEventChanges(profile, eventType, date = todayIso()) {
  const event = findLifeEvent(eventType);
  if (!event) throw new ApiError("Unknown life event", { status: 400 });
  return event.changes(editableFromProfile(profile), date);
}

async function simulateEvent(eventType, { signal } = {}) {
  const profile = await getCitizenProfile({ signal });
  const changes = lifeEventChanges(profile, eventType);
  return { profile, changes, results: await simulate(changes) };
}

export async function getResult(id, { signal, eventType } = {}) {
  const [items, events, simulation] = await Promise.all([
    getEligibility({ includeNotMatched: true, signal }),
    getCalendarEvents({ signal }),
    eventType ? simulateEvent(eventType, { signal }) : null,
  ]);
  const item = items.find((i) => String(i.rule.id) === String(id));
  if (!item) throw new ApiError("Result not found", { status: 404 });
  const today = todayIso();
  const simulated = simulation?.results.find((i) => String(i.rule.id) === String(id));
  const summary = simulation ? (simulated ? fromEligibility(simulated) : toSummary(item.rule, "NOT_MATCHED", [], item.sourceMayBeStale)) : fromEligibility(item);
  const d = item.rule.rule;
  return {
    ...summary,
    steps: [],
    documents: d.requiredDocuments ?? [],
    benefit: d.benefit ?? null,
    amount: null,
    deadlines: (d.deadlines ?? []).map((x) => x.description).filter(Boolean),
    upcomingDates: events.filter((e) => String(e.ruleId) === String(id) && !e.completed && e.dueDate >= today).map((e) => e.dueDate),
    reasons: [],
    resources: [],
    preparationMinutes: null,
    processingTime: null,
  };
}

export async function getObligations({ signal, from, to } = {}) {
  const [items, events] = await Promise.all([getEligibility({ signal }), getCalendarEvents({ signal, from, to })]);
  const today = todayIso();
  const userId = currentUserId();
  const { isDone } = useLocalCompletionStore.getState();
  const dated = dedupeBy(
    events.map((e) => toObligation(e, today)),
    (o) => `${o.type}|${normalizeTitle(o.title)}|${o.dueDate}`,
    (a, b) => a.completed && !b.completed
  );
  const datedTitles = new Set(dated.map((o) => `${o.type}|${normalizeTitle(o.title)}`));
  const undated = dedupeBy(
    items
      .filter((i) => i.status === "MATCHED" && i.rule.rule.type === "OBLIGATION" && !datedTitles.has(`OBLIGATION|${normalizeTitle(i.rule.rule.title)}`))
      .map((i) => ({
        occurrenceId: `rule-${i.rule.id}`,
        resultId: String(i.rule.id),
        type: "OBLIGATION",
        title: i.rule.rule.title,
        description: null,
        deadlineText: (i.rule.rule.deadlines ?? []).map((d) => d.description).find(Boolean) ?? null,
        dueDate: null,
        completed: isDone(userId, String(i.rule.id)),
        overdue: false,
        completable: true,
        local: true,
      })),
    (o) => normalizeTitle(o.title),
    (a, b) => Boolean(a.deadlineText) && !b.deadlineText
  );
  return [...dated, ...undated].sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
}

export async function setObligationCompleted(item, completed) {
  if (item.local) {
    useLocalCompletionStore.getState().setDone(currentUserId(), item.resultId, completed);
    return { ...item, completed };
  }
  if (!item.completable) throw new ApiError("This obligation has no date to mark", { status: 400 });
  return toObligation(await setCalendarEventCompleted(item.occurrenceId, item.dueDate, completed), todayIso());
}

export async function runSimulation({ eventType }) {
  const [current, { profile, changes, results }] = await Promise.all([getEligibility(), simulateEvent(eventType)]);
  const matched = (list) => new Set(list.filter((i) => i.status === "MATCHED").map((i) => String(i.rule.id)));
  const before = matched(current);
  const after = matched(results);
  const base = editableFromProfile(profile);
  return {
    eventType,
    items: results.filter((i) => i.status === "MATCHED" && !before.has(String(i.rule.id))).map(fromEligibility),
    removed: current.filter((i) => i.status === "MATCHED" && !after.has(String(i.rule.id))).map(fromEligibility),
    changed: JSON.stringify({ ...base, ...changes }) !== JSON.stringify(base),
  };
}

export async function confirmLifeEvent({ eventType, occurredAt }) {
  const profile = await getCitizenProfile();
  return updateCitizenProfile({ ...editableFromProfile(profile), ...lifeEventChanges(profile, eventType, occurredAt ?? todayIso()) });
}

export { getNotificationSettings, updateNotificationSettings } from "@/services/eligibilityApi";

export async function deleteAccount() {
  throw new ApiError("Account deletion is not available yet", { status: 501 });
}
