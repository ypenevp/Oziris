import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import { useNotificationSettings, useUpdateNotificationSettings } from "@/hooks/useCitizen";
import { theme } from "@/theme/theme";
import { controlStyle, mutedText } from "@/theme/ui";

const DAYS = [1, 3, 7, 14, 30];

export default function ReminderSettings() {
  const { t } = useTranslation();
  const settings = useNotificationSettings();
  const update = useUpdateNotificationSettings();
  if (!settings.data) return null;
  const { enabled, daysBefore } = settings.data;
  const save = (next) => update.mutate({ enabled, daysBefore, ...next });

  return (
    <section aria-labelledby="reminders-title" style={{ display: "grid", gap: theme.space.md, padding: theme.space.lg, border: `1px solid ${theme.border}`, borderRadius: theme.radius.sm }}>
      <h2 id="reminders-title" style={{ margin: 0, display: "flex", alignItems: "center", gap: theme.space.sm, fontSize: theme.size.lg }}>
        <Icon name="mail" style={{ color: theme.primaryText }} />
        {t("reminders.title")}
      </h2>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: `${theme.space.sm} ${theme.space.xl}` }}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: theme.space.sm, minHeight: theme.layout.tapTarget, cursor: "pointer" }}>
          <input type="checkbox" checked={enabled} disabled={update.isPending} onChange={(e) => save({ enabled: e.target.checked })} style={{ width: "1.4rem", height: "1.4rem", margin: 0, accentColor: theme.primary }} />
          {t("reminders.enabled")}
        </label>
        <label style={{ display: "inline-flex", alignItems: "center", gap: theme.space.sm }}>
          {t("reminders.daysBefore")}
          <select value={daysBefore} disabled={update.isPending || !enabled} onChange={(e) => save({ daysBefore: Number(e.target.value) })} style={{ ...controlStyle, width: "auto" }}>
            {[...new Set([...DAYS, daysBefore])].sort((a, b) => a - b).map((d) => (
              <option key={d} value={d}>
                {t("reminders.days", { count: d })}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role="status" style={{ ...mutedText, color: update.isError ? theme.danger : theme.textMuted }}>
        {update.isError ? t("obligations.saveError") : update.isSuccess ? t("profile.savedShort") : ""}
      </p>
    </section>
  );
}
