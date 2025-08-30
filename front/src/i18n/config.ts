import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export async function loadTranslations() {
  const response = await fetch("/langManifest.json");
  const manifest: Record<string, string> = await response.json();

  const resources: any = {};

  for (const [lang, path] of Object.entries(manifest)) {
    const res = await fetch(path);
    const data = await res.json();

    resources[lang] = { translation: data };
  }

  return resources;
}

loadTranslations().then((resources) => {
  i18n.use(initReactI18next).init({
    resources,
    lng: "en",
    fallbackLng: "en",
    supportedLngs: Object.keys(resources),
    interpolation: {
      escapeValue: false,
      format: (value, format, lng) => {
        if (value instanceof Date && format) {
          return new Intl.DateTimeFormat(lng, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(value);
        }
        return value;
      },
    },
    react: {
      useSuspense: false,
    },
  });
});

export default i18n;
