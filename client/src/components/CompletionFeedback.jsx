import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/ui/Button";
import Icon from "@/components/Icon";
import { useSetObligationCompleted } from "@/hooks/useCitizen";
import useCompletionStore from "@/store/CompletionStore";
import { theme } from "@/theme/theme";

export default function CompletionFeedback() {
  const { t } = useTranslation();
  const last = useCompletionStore((s) => s.last);
  const clear = useCompletionStore((s) => s.clearCompletion);
  const undo = useSetObligationCompleted();
  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(clear, 8000);
    return () => clearTimeout(timer);
  }, [last, clear]);
  if (!last) return null;
  return <div role="status" style={{ position: "fixed", bottom: theme.space.lg, left: "50%", transform: "translateX(-50%)", width: "min(34rem, calc(100% - 2rem))", zIndex: 20, display: "flex", alignItems: "center", flexWrap: "wrap", gap: theme.space.sm, padding: theme.space.md, border: `2px solid ${theme.success}`, borderRadius: theme.radius.sm, background: theme.surface, color: theme.success, boxShadow: theme.shadow.card }}><Icon name="check" /><span style={{ flex: "1 1 12rem", fontSize: theme.size.sm }}>{t("obligations.completedMessage")}</span><Button variant="secondary" size="sm" loading={undo.isPending} onClick={() => undo.mutate({ item: last, completed: false }, { onSuccess: clear })}>{t("obligations.undo")}</Button>{undo.isError && <span role="alert">{t("obligations.saveError")}</span>}</div>;
}
