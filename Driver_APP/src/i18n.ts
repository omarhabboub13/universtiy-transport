import * as Localization from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import ar from "./locales/ar.json";
import en from "./locales/en.json";

const resources = {
  en: { translation: en },
  ar: { translation: ar },
};

const fallbackLng = "en";
const deviceLanguage =
  Localization.getLocales()[0]?.languageCode || fallbackLng;

i18n.use(initReactI18next).init({
  resources,
  lng: deviceLanguage,
  fallbackLng,
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
  // ✅ Optional: compatibilityJSON can be removed or set to "v4"
  compatibilityJSON: "v4",
});

export default i18n;
