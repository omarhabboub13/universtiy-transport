import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import { HapticTab } from "@/components/HapticTab";
import { IconSymbol } from "@/components/ui/IconSymbol";
import TabBarBackground from "@/components/ui/TabBarBackground";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#1e3a8a", // Match homepage primary blue
        tabBarInactiveTintColor: "#64748b", // Match homepage secondary gray
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            backgroundColor: "#fff",
            borderTopColor: "#e2e8f0",
            borderTopWidth: 1,
            paddingTop: 8,
            paddingBottom: 8,
            height: 88,
          },
          default: {
            backgroundColor: "#fff",
            borderTopColor: "#e2e8f0",
            borderTopWidth: 1,
            elevation: 8,
            shadowColor: "#1e3a8a",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            paddingTop: 8,
            paddingBottom: 8,
            height: 70,
          },
        }),
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginTop: 4,
        },
        tabBarIconStyle: {
          marginBottom: 4,
        },
      }}
    >
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={24}
              name={focused ? "person.fill":"person"}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="homepage"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={24}
              name={focused ? "homekit" : "homekit"}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
