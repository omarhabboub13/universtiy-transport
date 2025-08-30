import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useEffect } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  StatusBar,
  Dimensions,
  I18nManager,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../utils/zustand";
import { useStudents } from "@/src/hooks/usestudent";
import { LinearGradient } from "expo-linear-gradient";
import "../../src/i18n"; // Verify this path points to BusManagementApp/src/i18n.ts

const { width } = Dimensions.get("window");

export default function Profile() {
  const { t, i18n } = useTranslation();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const { data, isLoading, error } = useStudents();

  // Handle RTL layout based on language
  useEffect(() => {
    const isRTL = i18n.language === "ar";
    I18nManager.forceRTL(isRTL);
  }, [i18n.language]);

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1e3a8a" />
        <Text
          style={[
            styles.loadingText,
            { textAlign: i18n.language === "ar" ? "right" : "center" },
          ]}
        >
          {t("profile.loading")}
        </Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <View style={styles.errorIcon}>
          <Ionicons name="alert-circle-outline" size={48} color="#dc2626" />
        </View>
        <Text
          style={[
            styles.errorText,
            { textAlign: i18n.language === "ar" ? "right" : "center" },
          ]}
        >
          {t("profile.error")}
        </Text>
        <TouchableOpacity style={styles.retryButton}>
          <Text style={styles.retryText}>{t("profile.retry")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const menuItems = [
    {
      icon: "person-outline",
      title: t("profile.menu.edit_profile"),
      action: () => {},
    },
    {
      icon: "notifications-outline",
      title: t("profile.menu.notifications"),
      action: () => {},
    },
    {
      icon: "settings-outline",
      title: t("profile.menu.settings"),
      action: () => {},
    },
    {
      icon: "help-circle-outline",
      title: t("profile.menu.help"),
      action: () => {},
    },
    {
      icon: "information-circle-outline",
      title: t("profile.menu.about"),
      action: () => {},
    },
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1e3a8a" />

        {/* Header with gradient */}
        <LinearGradient
          colors={["#1e3a8a", "#3730a3", "#4338ca"]}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View
              style={[
                styles.avatarSection,
                {
                  flexDirection: i18n.language === "ar" ? "row-reverse" : "row",
                },
              ]}
            >
              <View
                style={[
                  styles.avatarContainer,
                  {
                    marginRight: i18n.language === "ar" ? 0 : 16,
                    marginLeft: i18n.language === "ar" ? 16 : 0,
                  },
                ]}
              >
                <Image
                  source={{ uri: "https://via.placeholder.com/80" }}
                  style={styles.avatar}
                />
                <TouchableOpacity style={styles.cameraButton}>
                  <Ionicons name="camera" size={16} color="#ffffff" />
                </TouchableOpacity>
              </View>
              <View
                style={[
                  styles.userInfo,
                  {
                    alignItems:
                      i18n.language === "ar" ? "flex-end" : "flex-start",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.userName,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {data?.name ?? t("profile.default_name")}
                </Text>
                <Text
                  style={[
                    styles.userPhone,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {data?.phone ?? t("profile.default_phone")}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      flexDirection:
                        i18n.language === "ar" ? "row-reverse" : "row",
                      alignSelf:
                        i18n.language === "ar" ? "flex-end" : "flex-start",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      {
                        marginRight: i18n.language === "ar" ? 0 : 6,
                        marginLeft: i18n.language === "ar" ? 6 : 0,
                      },
                    ]}
                  />
                  <Text style={styles.statusText}>
                    {t("profile.status_active")}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Menu Items */}
          <View style={styles.menuContainer}>
            <Text
              style={[
                styles.sectionTitle,
                { textAlign: i18n.language === "ar" ? "right" : "left" },
              ]}
            >
              {t("profile.section_account")}
            </Text>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.menuItem,
                  index === menuItems.length - 1 && styles.lastMenuItem,
                  {
                    flexDirection:
                      i18n.language === "ar" ? "row-reverse" : "row",
                  },
                ]}
                onPress={item.action}
              >
                <View
                  style={[
                    styles.menuIconContainer,
                    {
                      marginRight: i18n.language === "ar" ? 0 : 12,
                      marginLeft: i18n.language === "ar" ? 12 : 0,
                    },
                  ]}
                >
                  <Ionicons name={item.icon as any} size={22} color="#1e3a8a" />
                </View>
                <Text
                  style={[
                    styles.menuText,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {item.title}
                </Text>
                <Ionicons
                  name={
                    i18n.language === "ar" ? "chevron-back" : "chevron-forward"
                  }
                  size={18}
                  color="#94a3b8"
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout Section */}
          <View style={styles.logoutContainer}>
            <TouchableOpacity
              style={[
                styles.logoutButton,
                {
                  flexDirection: i18n.language === "ar" ? "row-reverse" : "row",
                },
              ]}
              onPress={() => {
                clearAuth();
                router.push("/login");
              }}
            >
              <Ionicons name="log-out-outline" size={22} color="#dc2626" />
              <Text
                style={[
                  styles.logoutText,
                  {
                    marginLeft: i18n.language === "ar" ? 0 : 8,
                    marginRight: i18n.language === "ar" ? 8 : 0,
                  },
                ]}
              >
                {t("profile.sign_out")}
              </Text>
            </TouchableOpacity>
          </View>

          {/* App Version */}
          <View style={styles.versionContainer}>
            <Text
              style={[
                styles.versionText,
                { textAlign: i18n.language === "ar" ? "right" : "center" },
              ]}
            >
              {t("profile.version", { version: "1.0.0" })}
            </Text>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: "center",
  },
  avatarSection: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "#ffffff",
  },
  cameraButton: {
    position: "absolute",
    bottom: 2,
    right: 2,
    backgroundColor: "#1e3a8a",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 15,
    color: "#e2e8f0",
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10b981",
  },
  statusText: {
    fontSize: 12,
    color: "#ffffff",
    fontWeight: "500",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e3a8a",
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  menuContainer: {
    backgroundColor: "#ffffff",
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e3a8a",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  lastMenuItem: {
    borderBottomWidth: 0,
    paddingBottom: 20,
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    alignItems: "center",
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: "#334155",
    fontWeight: "500",
  },
  logoutContainer: {
    marginHorizontal: 20,
    marginTop: 20,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#fecaca",
    shadowColor: "#dc2626",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  logoutText: {
    fontSize: 16,
    color: "#dc2626",
    fontWeight: "600",
  },
  versionContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  versionText: {
    fontSize: 14,
    color: "#94a3b8",
    fontWeight: "500",
  },
  // Loading state styles
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748b",
    fontWeight: "500",
  },
  // Error state styles
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 20,
  },
  errorIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fef2f2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  errorText: {
    fontSize: 18,
    color: "#dc2626",
    fontWeight: "600",
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: "#1e3a8a",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  retryText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
