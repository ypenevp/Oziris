import { useEffect } from "react";
import useUIStore from "@/store/UIStore";
import applyPrefs from "@/theme/applyPrefs";
import i18n from "@/i18n";

export default function useApplyPrefs() {
  const theme = useUIStore((s) => s.theme);
  const contrast = useUIStore((s) => s.contrast);
  const textScale = useUIStore((s) => s.textScale);
  const language = useUIStore((s) => s.language);

  useEffect(() => {
    const apply = () => applyPrefs({ theme, contrast, textScale, language });
    const queries = ["(prefers-color-scheme: dark)", "(prefers-contrast: more)"].map((q) =>
      window.matchMedia(q)
    );

    apply();
    queries.forEach((q) => q.addEventListener("change", apply));
    return () => queries.forEach((q) => q.removeEventListener("change", apply));
  }, [theme, contrast, textScale, language]);

  useEffect(() => {
    if (i18n.language !== language) i18n.changeLanguage(language);
  }, [language]);
}
