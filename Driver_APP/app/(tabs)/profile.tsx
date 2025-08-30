import { useBuses } from "@/src/hooks/usebus";
import { useDrivers } from "@/src/hooks/usedrivers";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useDriverStore } from "../stores/driverStore";

export default function DriverProfilePage() {
  const driverId = useDriverStore((state) => state.driverId);
  const { drivers, isLoading: driversLoading } = useDrivers();
  const { data: buses, isLoading: busesLoading } = useBuses();

  const driver = useMemo(
    () => drivers?.find((d) => d._id === driverId),
    [drivers, driverId]
  );

  const bus = useMemo(
    () => buses?.find((b) => b._id === driver?.BusId),
    [buses, driver?.BusId]
  );

  if (driversLoading || busesLoading || !driverId) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1e3a8a" />
      </View>
    );
  }

  if (!driver) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Driver not found</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>👤 Driver Profile</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>{driver.name}</Text>

        <Text style={styles.label}>Phone</Text>
        <Text style={styles.value}>{driver.phone}</Text>

        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>
          {driver.isActive ? "✅ Active" : "❌ Inactive"}
        </Text>

        <Text style={styles.label}>Assigned Bus</Text>
        <Text style={styles.value}>
          {bus ? `Bus #${bus.number}` : "No bus assigned"}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: "#f8fafc",
    flexGrow: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  errorText: {
    color: "red",
    fontSize: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 24,
    color: "#1e3a8a",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#64748b",
    marginTop: 12,
    textTransform: "uppercase",
  },
  value: {
    fontSize: 18,
    fontWeight: "500",
    color: "#1e293b",
    marginTop: 4,
  },
});
