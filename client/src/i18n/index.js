import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import useUIStore from "@/store/UIStore";
import bg from "./locales/bg.json";
import en from "./locales/en.json";

export const LANGUAGES = ["bg", "en"];

export const INTL_LOCALES = { bg: "bg-BG", en: "en-GB" };

i18n.use(initReactI18next).init({
  resources: {
    bg: { translation: bg },
    en: { translation: en },
  },
  lng: useUIStore.getState().language,
  fallbackLng: "bg",
  supportedLngs: LANGUAGES,
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
