import { useUpdatlocation } from "@/src/hooks/usebus";
import { usePointTimesWithDetails, useUpdateIsRunning } from "@/src/hooks/usepoint-time";
import { Driver } from "@/src/types/driver.types";

import { useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo } from "react";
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

export default function Endpage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { driver } = useLocalSearchParams();
  const parsedDriver: Driver = useMemo(
    () => JSON.parse(driver as string),
    [driver]
  );

  const { data: tripData, isLoading: tripsLoading } =
    usePointTimesWithDetails();
  const { mutate: updateIsRunning, isPending: isUpdating } =
    useUpdateIsRunning();
  const { mutate: updateBusLocation } = useUpdatlocation();

  const assignedTrips = useMemo(() => {
    return (
      tripData?.point_times.filter(
        (item) => item.busId?._id === parsedDriver.BusId
      ) ?? []
    );
  }, [tripData, parsedDriver]);

  const handleEndAllTrips = () => {
    const runningTrips = assignedTrips.filter((trip) => trip.isRunning);

    if (runningTrips.length === 0) {
      Alert.alert("No Active Trips", "There are no running trips to end.");
      return;
    }

    Alert.alert(
      "End All Trips",
      `Are you sure you want to end all ${runningTrips.length} running trips?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "End All", style: "destructive", onPress: confirmEndAllTrips },
      ]
    );
  };

  const confirmEndAllTrips = async () => {
    try {
      const promises = assignedTrips.map((trip) => {
        if (trip.isRunning) {
          return new Promise<void>((resolve, reject) => {
            updateIsRunning(
              {
                id: trip._id,
                data: {
                  isRunning: false,
                  pointId: "",
                  timeId: "",
                  busId: "",
                  date: new Date(),
                },
              },
              {
                onSuccess: () => {
                  queryClient.invalidateQueries(["point_times_with_details"]);
                  resolve();
                },
                onError: (error) => reject(error),
              }
            );
          });
        }
        return Promise.resolve();
      });

      await Promise.all(promises);

      router.push({
        pathname: "/",
        params: { driver: JSON.stringify(parsedDriver) },
      });
    } catch (error) {
      console.error("Failed to end all trips:", error);
      Alert.alert("Error", "Failed to end some trips. Please try again.");
    }
  };

  const handleEndSingleTrip = (trip: any) => {
    if (!trip.isRunning) {
      Alert.alert("Trip Not Running", "This trip is not currently running.");
      return;
    }

    Alert.alert(
      "End Trip",
      `Are you sure you want to end the trip to ${trip.pointId.location}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "End Trip",
          style: "destructive",
          onPress: () => confirmEndSingleTrip(trip),
        },
      ]
    );
  };

  const confirmEndSingleTrip = async (trip: any) => {
    try {
      await new Promise<void>((resolve, reject) => {
        updateIsRunning(
          {
            id: trip._id,
            data: {
              isRunning: false,
              pointId: "",
              timeId: "",
              busId: "",
              date: new Date(),
            },
          },
          {
            onSuccess: () => {
              queryClient.invalidateQueries(["point_times_with_details"]);
              resolve();
            },
            onError: (error) => reject(error),
          }
        );
      });

      Alert.alert("Success", "Trip ended successfully!");
    } catch (error) {
      console.error("Failed to end trip:", error);
      Alert.alert("Error", "Failed to end trip. Please try again.");
    }
  };

  const runningTrips = assignedTrips.filter((trip) => trip.isRunning).length;
  const completedTrips = assignedTrips.filter((trip) => !trip.isRunning).length;
  const totalTrips = assignedTrips.length;

  // 🔁 Start location tracking
  useEffect(() => {
    let locationInterval: NodeJS.Timeout;

    const startTracking = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location access is required.");
        return;
      }

      const updateLocation = async () => {
        try {
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });

          updateBusLocation({
            id: parsedDriver.BusId,
            data: {
              number: "", // Fill with actual values if required
              plateNumber: "",
              maxCapacity: 0,
              state: "active",
              currentLocationX: location.coords.latitude,
              currentLocationY: location.coords.longitude,
            },
          });
        } catch (err) {
          console.error("Failed to update location:", err);
        }
      };

      await updateLocation();
      locationInterval = setInterval(updateLocation, 10000); // every 10s
    };

    startTracking();

    return () => {
      if (locationInterval) clearInterval(locationInterval);
    };
  }, [parsedDriver.BusId]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e3a8a" />

      <View style={styles.header}>
        <Text style={styles.title}>End Your Trips</Text>
        <Text style={styles.subtitle}>
          Manage and complete your active trips
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{totalTrips}</Text>
            <Text style={styles.summaryLabel}>Total Trips</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, styles.runningColor]}>
              {runningTrips}
            </Text>
            <Text style={styles.summaryLabel}>Running</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, styles.completedColor]}>
              {completedTrips}
            </Text>
            <Text style={styles.summaryLabel}>Completed</Text>
          </View>
        </View>
      </View>

      {tripsLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
          <Text style={styles.loadingText}>Loading your trips...</Text>
        </View>
      ) : assignedTrips.length > 0 ? (
        <>
          {runningTrips > 0 && (
            <TouchableOpacity
              style={[styles.endAllButton, isUpdating && styles.buttonDisabled]}
              onPress={handleEndAllTrips}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.endAllButtonText}>
                  🛑 End All Running Trips
                </Text>
              )}
            </TouchableOpacity>
          )}

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            {assignedTrips.map((item, index) => (
              <View key={index} style={styles.tripCard}>
                <View style={styles.tripHeader}>
                  <View style={styles.tripInfo}>
                    <Text style={styles.tripTitle}>Trip #{index + 1}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        item.isRunning
                          ? styles.statusRunning
                          : styles.statusCompleted,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          item.isRunning
                            ? styles.statusRunningText
                            : styles.statusCompletedText,
                        ]}
                      >
                        {item.isRunning ? "● Running" : "● Completed"}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.tripDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>📍 Location</Text>
                      <Text style={styles.detailValue}>
                        {item.pointId.location}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>🕒 Time</Text>
                      <Text style={styles.detailValue}>{item.timeId.time}</Text>
                    </View>
                  </View>

                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>📅 Date</Text>
                      <Text style={styles.detailValue}>
                        {new Date(item.date).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>🚌 Bus</Text>
                      <Text style={styles.detailValue}>
                        #{item.busId?.number || "N/A"}
                      </Text>
                    </View>
                  </View>

                  {item.isRunning && (
                    <TouchableOpacity
                      style={styles.endTripButton}
                      onPress={() => handleEndSingleTrip(item)}
                      disabled={isUpdating}
                    >
                      <Text style={styles.endTripButtonText}>
                        End This Trip
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>
        </>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🏁</Text>
          <Text style={styles.emptyTitle}>No Trips Found</Text>
          <Text style={styles.emptySubtitle}>
            You don't have any trips assigned. Go back to check for new
            assignments!
          </Text>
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
  runningColor: {
    color: "#ef4444",
  },
  completedColor: {
    color: "#22c55e",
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
  endAllButton: {
    backgroundColor: "#ef4444",
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: "#94a3b8",
  },
  endAllButtonText: {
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
    backgroundColor: "#fee2e2",
  },
  statusCompleted: {
    backgroundColor: "#dcfce7",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  statusRunningText: {
    color: "#dc2626",
  },
  statusCompletedText: {
    color: "#16a34a",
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
  endTripButton: {
    backgroundColor: "#ef4444",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 12,
    alignSelf: "flex-end",
  },
  endTripButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  backButton: {
    backgroundColor: "#64748b",
    marginHorizontal: 20,
    marginVertical: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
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
    marginBottom: 24,
  },
});
