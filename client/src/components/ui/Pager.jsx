import { useTranslation } from "react-i18next";
import Button from "@/components/ui/Button";
import { theme } from "@/theme/theme";
import { mutedText } from "@/theme/ui";

export default function Pager({ page, totalPages, onChange }) {
  const { t } = useTranslation();
  if (!totalPages || totalPages <= 1) return null;
  return (
    <nav aria-label={t("admin.pagination")} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: theme.space.md }}>
      <Button variant="secondary" size="sm" icon="chevronLeft" disabled={page <= 0} onClick={() => onChange(page - 1)}>
        {t("admin.previousPage")}
      </Button>
      <span style={mutedText}>{t("admin.pageOf", { page: page + 1, total: totalPages })}</span>
      <Button variant="secondary" size="sm" iconEnd="chevronRight" disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        {t("admin.nextPage")}
      </Button>
    </nav>
  );
}
