import { useBusById } from "@/src/hooks/bus.hooks";
import { PointTimeWithDetails } from "@/src/hooks/pointtime.type";
import {
  usePointTimesByStudentId,
  usePointTimesWithDetails,
} from "@/src/hooks/usepoint-time";
import { useCreateVote, useHasStudentVoted } from "@/src/hooks/usevote";
import i18n from "@/src/i18n";
import { voteService } from "@/src/services/vote.services";
import { CreateVoteDto, Vote } from "@/src/types/vote.types";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  I18nManager,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

const { width, height } = Dimensions.get("window");

export default function VoteManagementScreen() {
  const { t } = useTranslation();
  const [votes, setVotes] = useState<Vote[]>([]);
  const [selectedPointTime, setSelectedPointTime] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showVotesModal, setShowVotesModal] = useState(false);
  const [showMapView, setShowMapView] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const slideAnim = new Animated.Value(300);
  const mapSlideAnim = new Animated.Value(height);
  const DAMASCUS_COORDINATES = [37.162, 36.1995];

  // Bus tracking states
  const [busLocation, setBusLocation] = useState({
    lat: DAMASCUS_COORDINATES[1],
    lng: DAMASCUS_COORDINATES[0],
  });
  const [busId, setBusId] = useState<string | null>(null);
  const [isTrackingBus, setIsTrackingBus] = useState(false);
  const busTrackingInterval = useRef<NodeJS.Timeout | null>(null);
  const mapRef = useRef<MapView>(null);
  const { data: Voted } = useHasStudentVoted();
  console.log("msaweeet", Voted);

  // Fetch point times data
  const {
    data: pointTimesData,
    isLoading,
    refetch,
  } = usePointTimesWithDetails();

  // Fetch student point times
  const {
    data: studentPointTimes,
    isLoading: isLoadingStudentPointTimes,
    refetch: refetchStudentPointTimes,
  } = usePointTimesByStudentId();
  console.log("222", studentPointTimes);

  // Extract point times and get busId from the first point time
  const pointTimes = pointTimesData?.point_times || [];

  // Extract busId from pointTimes data
  useEffect(() => {
    console.log("📊 Point times data received:", pointTimes);

    if (pointTimes && pointTimes.length > 0) {
      const pointTimeWithBus = pointTimes.find(
        (pt) => pt.busId && pt.busId._id
      );

      if (pointTimeWithBus && pointTimeWithBus.busId) {
        const extractedBusId =
          typeof pointTimeWithBus.busId === "string"
            ? pointTimeWithBus.busId
            : pointTimeWithBus.busId._id;

        console.log("🚌 Bus ID extracted from point times:", extractedBusId);
        setBusId(extractedBusId);
      } else {
        console.log("❌ No bus ID found in point times");
        setBusId(null);
      }
    } else {
      console.log("❌ No point times available");
      setBusId(null);
    }
  }, [pointTimes]);

  // Log busId changes
  useEffect(() => {
    console.log("🚌 Bus ID state changed:", busId);
  }, [busId]);

  // Get bus data when we have busId
  const {
    data: busData,
    isLoading: isLoadingBus,
    refetch: refetchBus,
    error: busError,
  } = useBusById(busId || "");

  // Log bus data changes
  useEffect(() => {
    console.log("🚌 Bus data received:", busData);
    console.log("🚌 Bus loading state:", isLoadingBus);
    if (busError) {
      console.log("❌ Bus error:", busError);
    }
  }, [busData, isLoadingBus, busError]);

  // Update bus location when bus data changes
  useEffect(() => {
    console.log("🗺️ Checking bus data for location update:", {
      busData,
      hasLocationX: !!busData?.currentLocationX,
      hasLocationY: !!busData?.currentLocationY,
      locationX: busData?.currentLocationX,
      locationY: busData?.currentLocationY,
    });

    if (busData && busData.currentLocationX && busData.currentLocationY) {
      console.log("🗺️ Updating bus location:", {
        lat: busData.currentLocationX,
        lng: busData.currentLocationY,
      });

      const newLocation = {
        lat: busData.currentLocationX,
        lng: busData.currentLocationY,
      };

      setBusLocation(newLocation);

      if (showMapView && mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: newLocation.lat,
            longitude: newLocation.lng,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000
        );
      }
    } else {
      console.log("❌ Bus data incomplete or missing location coordinates");
    }
  }, [busData, showMapView]);

  // Start/stop bus tracking based on map visibility
  useEffect(() => {
    if (showMapView && busId) {
      startBusTracking();
    } else {
      stopBusTracking();
    }

    return () => {
      stopBusTracking();
    };
  }, [showMapView, busId]);

  const startBusTracking = () => {
    console.log("🔄 Starting bus tracking for busId:", busId);

    if (busTrackingInterval.current) {
      clearInterval(busTrackingInterval.current);
    }

    setIsTrackingBus(true);

    console.log("🔄 Initial bus data fetch");
    refetchBus?.();

    busTrackingInterval.current = setInterval(() => {
      console.log("⏰ Interval fetch - busId:", busId);

      if (busId) {
        console.log("🔄 Refetching bus data...");
        refetchBus?.();
      } else {
        console.log("❌ No busId available for tracking");
      }
    }, 10000);
  };

  const stopBusTracking = () => {
    console.log("🛑 Stopping bus tracking");
    if (busTrackingInterval.current) {
      clearInterval(busTrackingInterval.current);
      busTrackingInterval.current = null;
    }
    setIsTrackingBus(false);
  };

  // Handle RTL layout based on language
  useEffect(() => {
    const isRTL = i18n.language === "ar";
    I18nManager.forceRTL(isRTL);
  }, [i18n.language]);

  useEffect(() => {
    fetchVotes();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const refreshData = async () => {
        try {
          await fetchVotes();
          refetch?.();
          refetchStudentPointTimes?.();
        } catch (error) {
          console.error("Error refreshing on focus:", error);
        }
      };
      refreshData();
    }, [])
  );

  useEffect(() => {
    if (showVotesModal) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 8,
      }).start();
    } else {
      Animated.spring(slideAnim, {
        toValue: 300,
        useNativeDriver: true,
        tension: 80,
        friction: 8,
      }).start();
    }
  }, [showVotesModal]);

  useEffect(() => {
    if (showMapView) {
      Animated.spring(mapSlideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 8,
      }).start();
    } else {
      Animated.spring(mapSlideAnim, {
        toValue: height,
        useNativeDriver: true,
        tension: 80,
        friction: 8,
      }).start();
    }
  }, [showMapView]);

  const fetchVotes = async () => {
    setLoading(true);
    try {
      const data = await voteService.fetchAllVotes();
      setVotes(data);
    } catch (error) {
      console.error("Error fetching votes:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchVotes(),
        refetch?.(),
        refetchStudentPointTimes?.(),
        busId ? refetchBus?.() : Promise.resolve(),
      ]);
    } catch (error) {
      Alert.alert(t("error.title"), t("error.refresh_failed"));
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreateVote = async (pointTimeId: string) => {
    if (!pointTimeId) return;

    setLoading(true);
    try {
      const newVote: CreateVoteDto = {
        point_timeId: pointTimeId,
      };

      await createVoteMutation.mutateAsync(newVote);
      setSelectedPointTime(null);
      setHasVoted(true);
      await fetchVotes();
      Alert.alert(t("success.title"), t("success.vote_submitted"));
    } catch (error) {
      console.error("Error creating vote:", error);
      Alert.alert(t("error.title"), t("error.vote_failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleShowMap = () => {
    console.log("🗺️ Opening map view");
    setShowMapView(true);
  };

  const handleCloseMap = () => {
    console.log("🗺️ Closing map view");
    setShowMapView(false);
  };

  const handleDebugBusFetch = () => {
    console.log("🔍 Debug: Manual bus fetch");
    console.log("🔍 Current busId:", busId);
    console.log("🔍 Point times:", pointTimes);

    if (busId) {
      console.log("🔍 Triggering manual refetch...");
      refetchBus?.();
    } else {
      console.log("🔍 No busId available for fetch");
    }
  };

  const createVoteMutation = useCreateVote();

  const renderPointTimeCard = ({ item }: { item: PointTimeWithDetails }) => {
    const isSelected = selectedPointTime === item._id;

    return (
      <TouchableOpacity
        style={[
          styles.pointCard,
          isSelected && styles.selectedPointCard,
          { opacity: loading && !isSelected ? 0.5 : 1 },
        ]}
        onPress={() => {
          setSelectedPointTime(item._id);
          handleCreateVote(item._id);
        }}
        disabled={loading}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={isSelected ? ["#1e3a8a", "#3730a3"] : ["#ffffff", "#f8fafc"]}
          style={styles.cardGradient}
        >
          <View
            style={[
              styles.cardHeader,
              { flexDirection: i18n.language === "ar" ? "row-reverse" : "row" },
            ]}
          >
            <View style={styles.locationIcon}>
              <Ionicons
                name="location"
                size={20}
                color={isSelected ? "#ffffff" : "#1e3a8a"}
              />
            </View>
            <View
              style={[
                styles.pointInfo,
                {
                  alignItems:
                    i18n.language === "ar" ? "flex-end" : "flex-start",
                },
              ]}
            >
              <Text
                style={[
                  styles.locationText,
                  isSelected && styles.selectedText,
                  { textAlign: i18n.language === "ar" ? "right" : "left" },
                ]}
              >
                {item.pointId?.location || t("location.unknown")}
              </Text>
              <View
                style={[
                  styles.timeContainer,
                  {
                    flexDirection:
                      i18n.language === "ar" ? "row-reverse" : "row",
                  },
                ]}
              >
                <Ionicons
                  name="time"
                  size={14}
                  color={isSelected ? "#e2e8f0" : "#64748b"}
                />
                <Text
                  style={[
                    styles.timeText,
                    isSelected && styles.selectedSubText,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {item.timeId?.time || t("time.unknown")}
                </Text>
              </View>
              {item.busId && (
                <View
                  style={[
                    styles.busContainer,
                    {
                      flexDirection:
                        i18n.language === "ar" ? "row-reverse" : "row",
                    },
                  ]}
                >
                  <Ionicons
                    name="bus"
                    size={14}
                    color={isSelected ? "#e2e8f0" : "#64748b"}
                  />
                  <Text
                    style={[
                      styles.busText,
                      isSelected && styles.selectedSubText,
                      { textAlign: i18n.language === "ar" ? "right" : "left" },
                    ]}
                  >
                    {t("bus.number", {
                      number:
                        typeof item.busId === "string"
                          ? item.busId
                          : item.busId.number,
                    })}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.voteAction}>
              {loading && isSelected ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : isSelected ? (
                <View style={styles.checkIcon}>
                  <Ionicons name="checkmark" size={18} color="#10b981" />
                </View>
              ) : (
                <View style={styles.voteButton}>
                  <Ionicons name="add" size={18} color="#1e3a8a" />
                </View>
              )}
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderMapModal = () => {
    if (!showMapView) return null;

    return (
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          onPress={handleCloseMap}
          activeOpacity={1}
        />
        <Animated.View
          style={[
            styles.mapModalContent,
            {
              transform: [{ translateY: mapSlideAnim }],
            },
          ]}
        >
          <View style={styles.modalHandle} />
          <View style={styles.mapModalHeader}>
            <View
              style={[
                styles.mapHeaderContent,
                {
                  flexDirection: i18n.language === "ar" ? "row-reverse" : "row",
                },
              ]}
            >
              <Text
                style={[
                  styles.mapModalTitle,
                  { textAlign: i18n.language === "ar" ? "right" : "left" },
                ]}
              >
                {t("map.title")}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCloseMap}
              >
                <Ionicons name="close" size={18} color="#64748b" />
              </TouchableOpacity>
            </View>
            {isTrackingBus && (
              <View
                style={[
                  styles.trackingIndicator,
                  {
                    flexDirection:
                      i18n.language === "ar" ? "row-reverse" : "row",
                  },
                ]}
              >
                <View style={styles.trackingDot} />
                <Text
                  style={[
                    styles.trackingText,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {t("map.tracking_active")}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.mapContainer}>
            <View style={styles.busStatusContainer}>
              <View
                style={[
                  styles.busStatusHeader,
                  {
                    flexDirection:
                      i18n.language === "ar" ? "row-reverse" : "row",
                  },
                ]}
              >
                <Ionicons name="bus" size={20} color="#1e3a8a" />
                <Text
                  style={[
                    styles.busStatusTitle,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {t("bus.number", {
                    number: busData?.number || t("bus.loading"),
                  })}
                </Text>
                {isLoadingBus && (
                  <ActivityIndicator size="small" color="#1e3a8a" />
                )}
              </View>
              <View
                style={[
                  styles.coordinatesDisplay,
                  {
                    flexDirection:
                      i18n.language === "ar" ? "row-reverse" : "row",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.coordinateText,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {t("map.latitude", { value: busLocation.lat.toFixed(6) })}
                </Text>
                <Text
                  style={[
                    styles.coordinateText,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {t("map.longitude", { value: busLocation.lng.toFixed(6) })}
                </Text>
              </View>
              {busData && (
                <Text
                  style={[
                    styles.lastUpdateText,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {t("map.last_updated", {
                    time: new Date().toLocaleTimeString(),
                  })}
                </Text>
              )}

              <View>
                <Text>Bus ID: {busId || "Not set"}</Text>
                <Text>Bus Data: {busData ? "Available" : "Not available"}</Text>
                <TouchableOpacity onPress={handleDebugBusFetch}>
                  <Text>{t("debug.fetch")}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <MapView
              ref={mapRef}
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              initialRegion={{
                latitude: busLocation.lat,
                longitude: busLocation.lng,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              showsUserLocation={true}
              showsMyLocationButton={true}
              showsCompass={true}
              showsScale={true}
              zoomEnabled={true}
              scrollEnabled={true}
              pitchEnabled={true}
              rotateEnabled={true}
            >
              <Marker
                coordinate={{
                  latitude: busLocation.lat,
                  longitude: busLocation.lng,
                }}
                title={t("bus.number", {
                  number: busData?.number || t("bus.unknown"),
                })}
                description={t("bus.location", {
                  lat: busLocation.lat.toFixed(4),
                  lng: busLocation.lng.toFixed(4),
                })}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View style={styles.busMarker}>
                  <Ionicons name="bus" size={24} color="#ffffff" />
                </View>
              </Marker>
            </MapView>
          </View>
        </Animated.View>
      </View>
    );
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1e3a8a" />

        <LinearGradient
          colors={["#1e3a8a", "#3730a3", "#4338ca"]}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View
              style={[
                styles.headerTop,
                {
                  flexDirection: i18n.language === "ar" ? "row-reverse" : "row",
                },
              ]}
            >
              <View style={styles.headerIcon}>
                <Ionicons name="bus-outline" size={24} color="#ffffff" />
              </View>
              <Text
                style={[
                  styles.headerTitle,
                  { textAlign: i18n.language === "ar" ? "right" : "left" },
                ]}
              >
                {t("header.title")}
              </Text>
            </View>
            <Text
              style={[
                styles.headerSubtitle,
                { textAlign: i18n.language === "ar" ? "right" : "left" },
              ]}
            >
              {t("header.subtitle")}
            </Text>

            <View
              style={[
                styles.headerButtons,
                {
                  flexDirection: i18n.language === "ar" ? "row-reverse" : "row",
                },
              ]}
            >
              <TouchableOpacity
                style={styles.mapButton}
                onPress={handleShowMap}
              >
                <Ionicons name="map" size={16} color="#1e3a8a" />
                <Text
                  style={[
                    styles.mapButtonText,
                    { textAlign: i18n.language === "ar" ? "right" : "left" },
                  ]}
                >
                  {t("header.track_bus")}
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.languageButton}
              onPress={() => {
                const newLang = i18n.language === "en" ? "ar" : "en";
                i18n.changeLanguage(newLang);
              }}
            >
              <Ionicons name="language" size={16} color="#1e3a8a" />
              <Text
                style={[
                  styles.mapButtonText,
                  { textAlign: i18n.language === "ar" ? "right" : "left" },
                ]}
              >
                {i18n.language === "en"
                  ? t("header.language_ar")
                  : t("header.language_en")}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { textAlign: i18n.language === "ar" ? "right" : "left" },
              ]}
            >
              {t("section.title")}
            </Text>
            <Text
              style={[
                styles.sectionSubtitle,
                { textAlign: i18n.language === "ar" ? "right" : "left" },
              ]}
            >
              {t("section.subtitle")}
            </Text>
          </View>

          {isLoading && !refreshing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1e3a8a" />
            </View>
          ) : hasVoted || Voted ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="checkmark-circle" size={48} color="#10b981" />
              <Text
                style={[
                  styles.emptyTitle,
                  { textAlign: i18n.language === "ar" ? "right" : "left" },
                ]}
              >
                {t("vote.thank_you")}
              </Text>
              <Text
                style={[
                  styles.emptyText,
                  { textAlign: i18n.language === "ar" ? "right" : "left" },
                ]}
              >
                {t("vote.submitted")}
              </Text>
            </View>
          ) : (
            <FlatList
              data={pointTimes}
              renderItem={renderPointTimeCard}
              keyExtractor={(item) => item._id}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={["#1e3a8a", "#3730a3"]}
                  tintColor="#1e3a8a"
                  title={t("refresh.title")}
                  titleColor="#64748b"
                />
              }
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons name="location-outline" size={48} color="#94a3b8" />
                  <Text
                    style={[
                      styles.emptyTitle,
                      { textAlign: i18n.language === "ar" ? "right" : "left" },
                    ]}
                  >
                    {t("empty.title")}
                  </Text>
                  <Text
                    style={[
                      styles.emptyText,
                      { textAlign: i18n.language === "ar" ? "right" : "left" },
                    ]}
                  >
                    {t("empty.message")}
                  </Text>
                </View>
              }
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
          )}
        </View>

        {renderMapModal()}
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
    paddingBottom: 25,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: "center",
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: I18nManager.isRTL ? 0 : 12,
    marginLeft: I18nManager.isRTL ? 12 : 0,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#ffffff",
  },
  headerSubtitle: {
    fontSize: 15,
    color: "#e2e8f0",
    marginBottom: 16,
  },
  headerButtons: {
    flexDirection: "row",
    gap: 12,
  },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mapButtonText: {
    color: "#1e3a8a",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: I18nManager.isRTL ? 0 : 6,
    marginRight: I18nManager.isRTL ? 6 : 0,
  },
  languageButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#64748b",
  },
  pointCard: {
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  selectedPointCard: {
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  cardGradient: {
    borderRadius: 16,
    padding: 20,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(30, 58, 138, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: I18nManager.isRTL ? 0 : 16,
    marginLeft: I18nManager.isRTL ? 16 : 0,
  },
  pointInfo: {
    flex: 1,
  },
  locationText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
  },
  selectedText: {
    color: "#ffffff",
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  timeText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
    marginLeft: I18nManager.isRTL ? 0 : 6,
    marginRight: I18nManager.isRTL ? 6 : 0,
  },
  selectedSubText: {
    color: "#e2e8f0",
  },
  busContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  busText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
    marginLeft: I18nManager.isRTL ? 0 : 6,
    marginRight: I18nManager.isRTL ? 6 : 0,
  },
  voteAction: {
    alignItems: "center",
    justifyContent: "center",
  },
  checkIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  voteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#1e3a8a",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    margin: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
  },
  emptyText: {
    color: "#64748b",
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
  },
  listContent: {
    paddingBottom: 20,
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    justifyContent: "flex-end",
    height: 100,
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  mapModalContent: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: Dimensions.get("window").height * 0.85,
    maxHeight: Dimensions.get("window").height,
    paddingBottom: 20,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#cbd5e1",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 20,
  },
  mapModalHeader: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  mapHeaderContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  mapModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },
  trackingIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  trackingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10b981",
    marginRight: I18nManager.isRTL ? 0 : 8,
    marginLeft: I18nManager.isRTL ? 8 : 0,
  },
  trackingText: {
    fontSize: 12,
    color: "#10b981",
    fontWeight: "600",
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#ffffff",
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  busStatusContainer: {
    padding: 16,
    backgroundColor: "#f8fafc",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  busStatusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  busStatusTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginLeft: I18nManager.isRTL ? 0 : 8,
    marginRight: I18nManager.isRTL ? 8 : 0,
    flex: 1,
  },
  coordinatesDisplay: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  coordinateText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  lastUpdateText: {
    fontSize: 11,
    color: "#94a3b8",
  },
  map: {
    flex: 1,
    borderRadius: 16,
  },
  busMarker: {
    backgroundColor: "#1e3a8a",
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});
