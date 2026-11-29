import { useState } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import Notice from "@/components/auth/Notice";
import Button from "@/components/ui/Button";
import Pager from "@/components/ui/Pager";
import QueryState from "@/components/ui/QueryState";
import { useApproveRule, useRejectRule, useRules } from "@/hooks/useReview";
import { theme } from "@/theme/theme";
import { controlStyle, mutedText } from "@/theme/ui";
import { apiErrorMessage } from "@/utils/apiErrors";
import { formatDate } from "@/utils/dates";
import { isSafeExternalUrl } from "@/utils/safeUrl";

const STATUSES = ["PENDING", "APPROVED", "REJECTED"];
const label = { margin: 0, fontSize: theme.size.sm, fontWeight: theme.weight.semibold, color: theme.textMuted };

function RuleCard({ item }) {
  const { t, i18n } = useTranslation();
  const approve = useApproveRule();
  const reject = useRejectRule();
  const [reason, setReason] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [error, setError] = useState(null);
  const d = item.rule;
  const pending = item.status === "PENDING";
  const busy = approve.isPending || reject.isPending;
  const failure = approve.error ?? reject.error;

  const submitReject = () => {
    if (!reason.trim()) return setError(t("admin.reasonRequired"));
    reject.mutate({ id: item.id, reason: reason.trim() });
  };

  return (
    <article style={{ display: "grid", gap: theme.space.md, padding: theme.space.xl, border: `1px solid ${theme.border}`, borderTop: `4px solid ${d.type === "OBLIGATION" ? theme.danger : theme.primary}`, borderRadius: theme.radius.sm }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.md, alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={label}>{t(`types.${d.type}`)} · #{item.id}</span>
        <span style={{ fontWeight: theme.weight.semibold }}>
          {t(`admin.${item.status}`)}
          {item.autoValidated && ` · ${t("admin.autoValidated")}`}
        </span>
      </div>
      <h2 style={{ margin: 0, fontSize: theme.size.xl }}>{d.title}</h2>
      {d.description && <p style={{ margin: 0 }}>{d.description}</p>}
      <p style={{ margin: 0 }}>{[d.institution, d.legalBasis].filter(Boolean).join(" · ")}</p>
      {d.benefit && (
        <p style={{ margin: 0 }}>
          <strong>{t("detail.benefit")}:</strong> {d.benefit}
        </p>
      )}
      {d.deadlines?.length > 0 && (
        <div>
          <p style={label}>{t("detail.deadlines")}</p>
          <ul style={{ margin: 0, paddingLeft: "1.4rem" }}>
            {d.deadlines.map((x, i) => (
              <li key={i}>{x.description}</li>
            ))}
          </ul>
        </div>
      )}
      {d.evidence && (
        <blockquote style={{ margin: 0, paddingLeft: theme.space.md, borderLeft: `3px solid ${theme.border}`, color: theme.textMuted }}>
          {d.evidence}
        </blockquote>
      )}
      <details>
        <summary style={{ cursor: "pointer", color: theme.primaryText }}>{t("admin.conditions")}</summary>
        <pre style={{ margin: `${theme.space.sm} 0 0`, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: theme.size.sm, padding: theme.space.md, background: theme.surfaceSunken }}>{JSON.stringify({ conditions: d.conditions, exceptions: d.exceptions, missingFields: d.missingFields }, null, 2)}</pre>
      </details>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: theme.space.md }}>
        {isSafeExternalUrl(item.sourceUrl) && (
          <Button variant="secondary" size="sm" href={item.sourceUrl} iconEnd="external">
            {item.sourceTitle || t("admin.openSource")}
          </Button>
        )}
        {item.lastCheckedAt && <span style={mutedText}>{t("detail.verified", { date: formatDate(item.lastCheckedAt.slice(0, 10), i18n.language) })}</span>}
      </div>
      {item.rejectionReason && (
        <p style={{ margin: 0 }}>
          <strong>{t("admin.reason")}:</strong> {item.rejectionReason}
        </p>
      )}
      {pending && (
        <div style={{ display: "grid", gap: theme.space.md, paddingTop: theme.space.md, borderTop: `1px solid ${theme.border}` }}>
          {rejecting && (
            <div style={{ display: "grid", gap: theme.space.xs }}>
              <label htmlFor={`reason-${item.id}`} style={{ fontWeight: theme.weight.semibold }}>
                {t("admin.reason")}
              </label>
              <textarea id={`reason-${item.id}`} value={reason} maxLength={1000} onChange={(e) => { setReason(e.target.value); setError(null); }} aria-invalid={error ? true : undefined} style={{ ...controlStyle, minHeight: "5rem", padding: theme.space.md }} />
              {error && <p role="alert" style={{ margin: 0, color: theme.danger }}>{error}</p>}
            </div>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.sm }}>
            {!rejecting && (
              <Button icon="check" loading={approve.isPending} disabled={busy} onClick={() => approve.mutate(item.id)}>
                {t("admin.approve")}
              </Button>
            )}
            <Button variant="dangerQuiet" icon="close" loading={reject.isPending} disabled={busy} onClick={() => (rejecting ? submitReject() : setRejecting(true))}>
              {rejecting ? t("admin.confirmReject") : t("admin.reject")}
            </Button>
            {rejecting && (
              <Button variant="quiet" disabled={busy} onClick={() => setRejecting(false)}>
                {t("common.cancel")}
              </Button>
            )}
          </div>
          {failure && <Notice>{apiErrorMessage(failure, t)}</Notice>}
        </div>
      )}
    </article>
  );
}

export default function AdminRulesPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const status = STATUSES.includes(params.get("status")) ? params.get("status") : "PENDING";
  const page = Math.max(0, Number(params.get("page")) || 0);
  const rules = useRules(status, page);
  const items = rules.data?.content ?? [];

  return (
    <div style={{ display: "grid", gap: theme.space.xl }}>
      <div role="group" aria-label={t("admin.filter")} style={{ display: "flex", flexWrap: "wrap", gap: theme.space.sm }}>
        {STATUSES.map((s) => (
          <Button key={s} size="sm" variant={s === status ? "primary" : "secondary"} aria-pressed={s === status} onClick={() => setParams({ status: s }, { replace: true })}>
            {t(`admin.${s}`)}
          </Button>
        ))}
      </div>
      <QueryState query={rules} isEmpty={items.length === 0} empty={t("admin.empty")}>
        <div style={{ display: "grid", gap: theme.space.xl }}>
          {items.map((item) => (
            <RuleCard key={item.id} item={item} />
          ))}
        </div>
      </QueryState>
      <Pager page={page} totalPages={rules.data?.totalPages ?? rules.data?.page?.totalPages} onChange={(next) => setParams({ status, page: String(next) }, { replace: true })} />
    </div>
  );
}
