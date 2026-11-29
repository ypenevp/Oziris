import { useTranslation } from "react-i18next";
import Notice from "@/components/auth/Notice";
import Button from "@/components/ui/Button";
import { theme } from "@/theme/theme";
import { apiErrorMessage } from "@/utils/apiErrors";

export default function QueryState({ query, isEmpty = false, empty, errorMessages, children }) {
  const { t } = useTranslation();

  if (query.isPending) {
    return (
      <div role="status" aria-busy="true" style={{ display: "grid", gap: theme.space.md }}>
        <span style={{ color: theme.textMuted }}>{t("common.loading")}</span>
        {[0, 1, 2].map((i) => (
          <span key={i} aria-hidden="true" style={{ height: "1.1rem", width: `${85 - i * 20}%`, borderRadius: theme.radius.sm, background: theme.surfaceSunken }} />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <Notice
        action={
          <div>
            <Button variant="secondary" icon="refresh" onClick={() => query.refetch()} loading={query.isFetching}>
              {t("common.tryAgain")}
            </Button>
          </div>
        }
      >
        {apiErrorMessage(query.error, t, errorMessages)}
      </Notice>
    );
  }

  if (isEmpty) {
    return <p style={{ margin: 0, padding: `${theme.space.lg} 0`, color: theme.textMuted }}>{empty}</p>;
  }

  return children;
}
