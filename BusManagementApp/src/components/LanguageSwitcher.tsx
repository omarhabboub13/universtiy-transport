import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, i18n.language === "en" && styles.activeButton]}
        onPress={() => changeLanguage("en")}
      >
        <Text
          style={[
            styles.buttonText,
            i18n.language === "en" && styles.activeButtonText,
          ]}
        >
          English
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, i18n.language === "ar" && styles.activeButton]}
        onPress={() => changeLanguage("ar")}
      >
        <Text
          style={[
            styles.buttonText,
            i18n.language === "ar" && styles.activeButtonText,
          ]}
        >
          العربية
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
  },
  activeButton: {
    backgroundColor: "#007AFF",
  },
  buttonText: {
    color: "#333",
  },
  activeButtonText: {
    color: "white",
  },
});
