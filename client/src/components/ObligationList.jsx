import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import RowLink from "@/components/ui/RowLink";
import { useSetObligationCompleted } from "@/hooks/useCitizen";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { theme } from "@/theme/theme";
import { listReset, rowTitle } from "@/theme/ui";
import { formatDate } from "@/utils/dates";

export function DueLine({ item }) {
  const { t, i18n } = useTranslation();
  const date = item.dueDate && formatDate(item.dueDate, i18n.language);
  if (item.completed) return <span style={{ fontSize: theme.size.sm, color: theme.success }}>{t("obligations.doneLabel")}</span>;
  if (!date && item.deadlineText) return <span style={{ fontSize: theme.size.sm, color: theme.danger, fontWeight: theme.weight.semibold }}>{t("obligations.deadlineText", { text: item.deadlineText })}</span>;
  if (!date) return <span style={{ fontSize: theme.size.sm, color: theme.textMuted }}>{t("obligations.noDate")}</span>;
  return <span style={{ fontSize: theme.size.sm, color: theme.danger, fontWeight: theme.weight.semibold }}>{t(item.overdue ? "obligations.overdue" : "obligations.until", { date })}</span>;
}

function ObligationRow({ item }) {
  const { t } = useTranslation();
  const toggle = useSetObligationCompleted();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [phase, setPhase] = useState("idle");
  const [confirming, setConfirming] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (checked) => {
    if (phase !== "idle" || toggle.isPending) return;
    if (!checked) {
      toggle.mutate({ item, completed: false });
      return;
    }
    setConfirming(true);
  };

  const complete = () => {
    setConfirming(false);
    setPhase("checked");
    timer.current = setTimeout(() => {
      setPhase("leaving");
      timer.current = setTimeout(() => toggle.mutate({ item, completed: true }, {
        onError: () => setPhase("idle"),
      }), reducedMotion ? 0 : 240);
    }, reducedMotion ? 0 : 160);
  };
  const checked = item.completed || phase !== "idle";

  return (
    <li className={phase === "leaving" ? "oz-completing" : checked ? "oz-checked" : undefined} style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: theme.space.md, alignItems: "center", borderBottom: `1px solid ${theme.border}` }}>
      {item.completable ? (
        <label style={{ display: "grid", placeItems: "center", minWidth: theme.layout.tapTarget, minHeight: theme.layout.tapTarget, cursor: "pointer" }}>
          <input type="checkbox" checked={checked} disabled={phase !== "idle" || toggle.isPending} onChange={(event) => change(event.target.checked)} aria-label={t(item.completed ? "obligations.markUndone" : "obligations.markDone", { title: item.title })} style={{ width: "1.5rem", height: "1.5rem", margin: 0, accentColor: theme.primary, cursor: "pointer" }} />
        </label>
      ) : (
        <span aria-hidden="true" style={{ minWidth: theme.layout.tapTarget }} />
      )}
      <RowLink to={`/results/${item.resultId}?occurrence=${encodeURIComponent(item.occurrenceId)}`} muted={checked}>
        <DueLine item={{ ...item, completed: checked }} />
        <span className="oz-task-title" style={{ ...rowTitle, textDecorationLine: checked ? "line-through" : "none" }}>{item.title}</span>
      </RowLink>
      {toggle.isError && <p role="alert" style={{ gridColumn: "1 / -1", margin: 0, color: theme.danger, fontSize: theme.size.sm }}>{t("obligations.saveError")}</p>}
      {item.completable && (
        <ConfirmDialog
          open={confirming}
          title={t("obligations.confirmTitle")}
          confirmLabel={t("obligations.confirmYes")}
          cancelLabel={t("obligations.confirmNo")}
          onConfirm={complete}
          onCancel={() => setConfirming(false)}
        >
          <p style={{ margin: 0 }}><strong>{item.title}</strong></p>
          <p style={{ margin: `${theme.space.sm} 0 0`, color: theme.textMuted }}>{t("obligations.confirmBody")}</p>
        </ConfirmDialog>
      )}
    </li>
  );
}

export default function ObligationList({ items }) {
  return <ul style={listReset}>{items.map((item) => <ObligationRow key={item.occurrenceId} item={item} />)}</ul>;
}
