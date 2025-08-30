import React, { useEffect } from "react";
import { I18nManager } from "react-native";
import { useTranslation } from "react-i18next";

interface RTLProviderProps {
  children: React.ReactNode;
}

export const RTLProvider: React.FC<RTLProviderProps> = ({ children }) => {
  const { i18n } = useTranslation();

  useEffect(() => {
    const isRTL = i18n.language === "ar";
    if (I18nManager.isRTL !== isRTL) {
      I18nManager.allowRTL(isRTL);
      I18nManager.forceRTL(isRTL);
      // Note: You might need to restart the app for RTL changes to take effect
    }
  }, [i18n.language]);

  return <>{children}</>;
};
