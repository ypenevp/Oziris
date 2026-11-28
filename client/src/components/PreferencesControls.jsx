import { useTranslation } from "react-i18next";
import { INTL_LOCALES } from "@/i18n";
import useUIStore from "@/store/UIStore";
import { srOnly, theme } from "@/theme/theme";

const TEXT_SCALES = [1, 1.25, 1.5];

const fieldset = {
  border: 0,
  margin: 0,
  padding: 0,
  display: "grid",
  gap: theme.space.lg,
  gridTemplateColumns: "repeat(auto-fit, minmax(min(11rem, 100%), 1fr))",
};

const label = {
  display: "grid",
  gap: theme.space.xs,
  fontSize: theme.size.sm,
  fontWeight: theme.weight.medium,
  color: theme.text,
};

const select = {
  minHeight: theme.layout.tapTarget,
  padding: `0 ${theme.space.md}`,
  border: `1px solid ${theme.borderStrong}`,
  borderRadius: theme.radius.sm,
  background: theme.surface,
  color: theme.text,
  font: "inherit",
  fontSize: theme.size.md,
};

export default function PreferencesControls() {
  const { t } = useTranslation();
  const themePref = useUIStore((s) => s.theme);
  const contrast = useUIStore((s) => s.contrast);
  const textScale = useUIStore((s) => s.textScale);
  const language = useUIStore((s) => s.language);
  const setTheme = useUIStore((s) => s.setTheme);
  const setContrast = useUIStore((s) => s.setContrast);
  const setTextScale = useUIStore((s) => s.setTextScale);
  const setLanguage = useUIStore((s) => s.setLanguage);

  const percent = new Intl.NumberFormat(INTL_LOCALES[language], { style: "percent" });

  return (
    <fieldset style={fieldset}>
      <legend style={srOnly}>{t("prefs.title")}</legend>

      <label style={label}>
        {t("prefs.theme")}
        <select style={select} value={themePref} onChange={(e) => setTheme(e.target.value)}>
          <option value="system">{t("prefs.themeSystem")}</option>
          <option value="light">{t("prefs.themeLight")}</option>
          <option value="dark">{t("prefs.themeDark")}</option>
        </select>
      </label>

      <label style={label}>
        {t("prefs.contrast")}
        <select style={select} value={contrast} onChange={(e) => setContrast(e.target.value)}>
          <option value="system">{t("prefs.contrastSystem")}</option>
          <option value="normal">{t("prefs.contrastNormal")}</option>
          <option value="more">{t("prefs.contrastMore")}</option>
        </select>
      </label>

      <label style={label}>
        {t("prefs.textSize")}
        <select
          style={select}
          value={textScale}
          onChange={(e) => setTextScale(Number(e.target.value))}
        >
          {TEXT_SCALES.map((scale) => (
            <option key={scale} value={scale}>
              {percent.format(scale)}
            </option>
          ))}
        </select>
      </label>

      <label style={label}>
        {t("prefs.language")}
        <select style={select} value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="bg" lang="bg">Български</option>
          <option value="en" lang="en">English</option>
        </select>
      </label>
    </fieldset>
  );
}
