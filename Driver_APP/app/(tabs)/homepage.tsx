import {
  usePointTimesWithDetails,
  useUpdateIsRunning,
} from "@/src/hooks/usepoint-time";
import i18n from "@/src/i18n"; // ✅ This is required for i18n.changeLanguage()
import { Driver } from "@/src/types/driver.types";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDriverStore } from "../stores/driverStore";

export default function HomePage() {
  const router = useRouter();
  const { driver } = useLocalSearchParams();
  const { clearDriverId } = useDriverStore();

  const parsedDriver: Driver = useMemo(
    () => JSON.parse(driver as string),
    [driver]
  );
  const { t } = useTranslation();
  const { data: tripData, isLoading: tripsLoading } =
    usePointTimesWithDetails();
  const { mutate: updateIsRunning, isPending: isUpdating } =
    useUpdateIsRunning();

  const assignedTrips = useMemo(() => {
    return (
      tripData?.point_times.filter(
        (item) => item.busId?._id === parsedDriver.BusId
      ) ?? []
    );
  }, [tripData, parsedDriver]);

  const handleStartAllTrips = async () => {
    try {
      const promises = assignedTrips.map((trip) => {
        if (!trip.isRunning) {
          return new Promise<void>((resolve, reject) => {
            updateIsRunning(
              {
                id: trip._id,
                data: {
                  isRunning: true,
                  pointId: "",
                  timeId: "",
                  busId: "",
                  date: new Date(),
                },
              },
              {
                onSuccess: () => resolve(),
                onError: (error) => reject(error),
              }
            );
          });
        }
        return Promise.resolve();
      });

      await Promise.all(promises);

      router.push({
        pathname: "/endtrip",
        params: {
          driver: JSON.stringify(parsedDriver),
        },
      });
    } catch (error) {
      console.error("Failed to start all trips:", error);
    }
  };

  const handleLogout = () => {
    Alert.alert(t("logout.title"), t("logout.message"), [
      {
        text: t("logout.cancel"),
        style: "cancel",
      },
      {
        text: t("logout.confirm"),
        style: "destructive",
        onPress: () => {
          clearDriverId();
          router.replace("/login");
        },
      },
    ]);
  };

  // Language switcher handler
  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  const runningTrips = assignedTrips.filter((trip) => trip.isRunning).length;
  const totalTrips = assignedTrips.length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e3a8a" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>{t("trips.title")}</Text>
            <Text style={styles.subtitle}>
              {t("trips.welcome", { name: parsedDriver.name || "Driver" })}
            </Text>
          </View>
          <View style={styles.headerRight}>
            {/* Language Switcher */}
            <View style={styles.languageSwitcher}>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  i18n.language === "en" && styles.languageButtonActive,
                ]}
                onPress={() => handleLanguageChange("en")}
              >
                <Text
                  style={[
                    styles.languageButtonText,
                    i18n.language === "en" && styles.languageButtonTextActive,
                  ]}
                >
                  EN
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  i18n.language === "ar" && styles.languageButtonActive,
                ]}
                onPress={() => handleLanguageChange("ar")}
              >
                <Text
                  style={[
                    styles.languageButtonText,
                    i18n.language === "ar" && styles.languageButtonTextActive,
                  ]}
                >
                  AR
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Text style={styles.logoutButtonText}>{t("logout.button")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Trip Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{totalTrips}</Text>
            <Text style={styles.summaryLabel}>{t("summary.total")}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{runningTrips}</Text>
            <Text style={styles.summaryLabel}>{t("summary.active")}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {totalTrips - runningTrips}
            </Text>
            <Text style={styles.summaryLabel}>{t("summary.pending")}</Text>
          </View>
        </View>
      </View>

      {tripsLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
          <Text style={styles.loadingText}>{t("loading.text")}</Text>
        </View>
      ) : assignedTrips.length > 0 ? (
        <>
          {/* Start All Button */}
          <TouchableOpacity
            style={[styles.startButton, isUpdating && styles.buttonDisabled]}
            onPress={handleStartAllTrips}
            disabled={isUpdating}
          >
            {isUpdating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.startButtonText}>{t("trips.startAll")}</Text>
            )}
          </TouchableOpacity>

          {/* Trips List */}
          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            {assignedTrips.map((item, index) => (
              <View key={index} style={styles.tripCard}>
                <View style={styles.tripHeader}>
                  <View style={styles.tripInfo}>
                    <Text style={styles.tripTitle}>
                      {t("trip.number", { number: index + 1 })}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        item.isRunning
                          ? styles.statusRunning
                          : styles.statusPending,
                      ]}
                    >
                      <Text style={styles.statusText}>
                        {item.isRunning ? t("trip.running") : t("trip.pending")}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.tripDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>
                        {t("trip.location")}
                      </Text>
                      <Text style={styles.detailValue}>
                        {item.pointId.location}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>{t("trip.time")}</Text>
                      <Text style={styles.detailValue}>{item.timeId.time}</Text>
                    </View>
                  </View>

                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>{t("trip.date")}</Text>
                      <Text style={styles.detailValue}>
                        {new Date(item.date).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>{t("trip.bus")}</Text>
                      <Text style={styles.detailValue}>
                        #{item.busId?.number || "N/A"}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🚌</Text>
          <Text style={styles.emptyTitle}>{t("empty.title")}</Text>
          <Text style={styles.emptySubtitle}>{t("empty.subtitle")}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    backgroundColor: "#1e3a8a",
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#e2e8f0",
    textAlign: "center",
    opacity: 0.9,
  },
  languageSwitcher: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 8,
    padding: 2,
  },
  languageButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  languageButtonActive: {
    backgroundColor: "#fff",
  },
  languageButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  languageButtonTextActive: {
    color: "#1e3a8a",
  },
  logoutButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  summaryCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e3a8a",
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#64748b",
    textTransform: "uppercase",
    fontWeight: "600",
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#e2e8f0",
    marginHorizontal: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748b",
  },
  startButton: {
    backgroundColor: "#1e3a8a",
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: "#94a3b8",
  },
  startButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  scroll: {
    flex: 1,
    marginTop: 20,
    paddingHorizontal: 20,
  },
  tripCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },
  tripHeader: {
    backgroundColor: "#f1f5f9",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  tripInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tripTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusRunning: {
    backgroundColor: "#dcfce7",
  },
  statusPending: {
    backgroundColor: "#fef3c7",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1e293b",
  },
  tripDetails: {
    padding: 16,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
    marginRight: 10,
  },
  detailLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  detailValue: {
    fontSize: 16,
    color: "#1e293b",
    fontWeight: "500",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 24,
  },
});
