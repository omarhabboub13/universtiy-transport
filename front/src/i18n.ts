import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export type Language = {
  code: string;
  name: string;
};

export const initializeI18n = async (): Promise<Language[]> => {
  const manifestRes = await fetch("/locales/manifest.json");
  const manifest = await manifestRes.json();

  const languages: Language[] = Object.entries(manifest).map(
    ([code, name]) => ({
      code,
      name: name as string,
    })
  );

  const resources: Record<string, { translation: any }> = {};

  for (const lang of languages) {
    const res = await fetch(`/locales/${lang.code}.json`);
    const data = await res.json();
    resources[lang.code] = { translation: data };
  }

  await i18n.use(initReactI18next).init({
    resources,
    lng: "en", // default language
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });

  return languages;
};

export default i18n;
