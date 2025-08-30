import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Fragment, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { I18nManager, StyleSheet } from "react-native";
import "../../src/i18n"; // Import i18n configuration

export default function TabsLayout() {
  const { t, i18n } = useTranslation();

  // Handle RTL layout based on language
  useEffect(() => {
    const isRTL = i18n.language === "ar";
    I18nManager.forceRTL(isRTL);
  }, [i18n.language]);

  return (
    <Fragment>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: "#1e40af",
          tabBarInactiveTintColor: "#6b7280",
          tabBarStyle: [
            styles.tabBar,
            {
              flexDirection: i18n.language === "ar" ? "row-reverse" : "row",
            },
          ],
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
            textAlign: i18n.language === "ar" ? "right" : "left",
          },
        }}
      >
        <Tabs.Screen
          name="profile"
          options={{
            title: t("common.profile"),
            tabBarLabel: t("common.profile"),
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="person-outline"
                size={size}
                color={color}
                style={{
                  marginLeft: i18n.language === "ar" ? 8 : 0,
                  marginRight: i18n.language === "ar" ? 0 : 8,
                }}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="home"
          options={{
            title: t("common.home"),
            tabBarLabel: t("common.home"),
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="home-outline"
                size={size}
                color={color}
                style={{
                  marginLeft: i18n.language === "ar" ? 8 : 0,
                  marginRight: i18n.language === "ar" ? 0 : 8,
                }}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="presets"
          options={{
            title: t("common.presets"),
            tabBarLabel: t("common.presets"),
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="time-outline"
                size={size}
                color={color}
                style={{
                  marginLeft: i18n.language === "ar" ? 8 : 0,
                  marginRight: i18n.language === "ar" ? 0 : 8,
                }}
              />
            ),
          }}
        />
      </Tabs>
    </Fragment>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
});
