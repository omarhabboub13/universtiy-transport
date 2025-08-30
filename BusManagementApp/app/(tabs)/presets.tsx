import {
  useCreatePreset,
  useDeletePreset,
  usePresets,
  useUpdatePreset,
} from "@/src/hooks/usepreset";
import { CreatePresetDto, Preset } from "@/src/types/preset.type";
import { Stack } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  I18nManager,
} from "react-native";
import { useTranslation } from "react-i18next";
import "../../src/i18n"; // Import i18n (adjust path if needed)

// Options for dropdowns (translated dynamically)
const DAY_OPTIONS = [
  "Friday",
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
];

const START_HOUR_OPTIONS = ["8:30", "10:00", "11:45", "1:15"];

const END_HOUR_OPTIONS = ["10:00", "11:30", "1:00", "3:00"];

const Presets = () => {
  const { t, i18n } = useTranslation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingPreset, setEditingPreset] = useState<Preset | null>(null);
  const [formData, setFormData] = useState<CreatePresetDto>({
    day: "",
    start_hour: "",
    end_hour: "",
  });

  // Dropdown visibility states
  const [showDayDropdown, setShowDayDropdown] = useState(false);
  const [showStartHourDropdown, setShowStartHourDropdown] = useState(false);
  const [showEndHourDropdown, setShowEndHourDropdown] = useState(false);

  // React Query hooks
  const { data: presets, isLoading, error, refetch } = usePresets();
  const createPresetMutation = useCreatePreset();
  const updatePresetMutation = useUpdatePreset();
  const deletePresetMutation = useDeletePreset();

  // Handle RTL layout
  useEffect(() => {
    const isRTL = i18n.language === "ar";
    I18nManager.forceRTL(isRTL);
  }, [i18n.language]);

  const resetForm = () => {
    setFormData({
      day: "",
      start_hour: "",
      end_hour: "",
    });
    setEditingPreset(null);
    setShowDayDropdown(false);
    setShowStartHourDropdown(false);
    setShowEndHourDropdown(false);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalVisible(true);
  };

  const openEditModal = (preset: Preset) => {
    setFormData({
      day: preset.day,
      start_hour: preset.start_hour,
      end_hour: preset.end_hour,
    });
    setEditingPreset(preset);
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
    resetForm();
  };

  const handleSubmit = async () => {
    // Basic validation
    if (!formData.day || !formData.start_hour || !formData.end_hour) {
      Alert.alert(t("presets.error_title"), t("presets.validation_error"));
      return;
    }

    try {
      if (editingPreset) {
        // Update existing preset
        await updatePresetMutation.mutateAsync({
          id: editingPreset._id,
          data: formData,
        });
        Alert.alert(t("presets.success_title"), t("presets.update_success"));
      } else {
        // Create new preset
        await createPresetMutation.mutateAsync(formData);
        Alert.alert(t("presets.success_title"), t("presets.create_success"));
      }
      closeModal();
    } catch (error) {
      Alert.alert(t("presets.error_title"), t("presets.save_error"));
    }
  };

  const handleDelete = (preset: Preset) => {
    Alert.alert(
      t("presets.delete_title"),
      t("presets.delete_confirm", { day: preset.day }),
      [
        { text: t("presets.cancel"), style: "cancel" },
        {
          text: t("presets.delete"),
          style: "destructive",
          onPress: async () => {
            try {
              await deletePresetMutation.mutateAsync(preset._id);
              Alert.alert(
                t("presets.success_title"),
                t("presets.delete_success")
              );
            } catch (error) {
              Alert.alert(t("presets.error_title"), t("presets.delete_error"));
            }
          },
        },
      ]
    );
  };

  const CustomDropdown = ({
    label,
    value,
    options,
    isVisible,
    onToggle,
    onSelect,
  }: {
    label: string;
    value: string;
    options: string[];
    isVisible: boolean;
    onToggle: () => void;
    onSelect: (option: string) => void;
  }) => (
    <View style={styles.inputGroup}>
      <Text
        style={[
          styles.label,
          { textAlign: i18n.language === "ar" ? "right" : "left" },
        ]}
      >
        {t(`presets.${label.toLowerCase().replace(" ", "_")}`)}
      </Text>
      <TouchableOpacity
        style={[
          styles.dropdown,
          { flexDirection: i18n.language === "ar" ? "row-reverse" : "row" },
        ]}
        onPress={onToggle}
      >
        <Text style={[styles.dropdownText, !value && styles.placeholderText]}>
          {value
            ? t(`presets.options.${value}`)
            : t(`presets.select_${label.toLowerCase().replace(" ", "_")}`)}
        </Text>
        <Text style={styles.dropdownArrow}>{isVisible ? "▲" : "▼"}</Text>
      </TouchableOpacity>
      {isVisible && (
        <View style={styles.dropdownOptions}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              style={styles.dropdownOption}
              onPress={() => {
                onSelect(option);
                onToggle();
              }}
            >
              <Text style={styles.dropdownOptionText}>
                {t(`presets.options.${option}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const TableHeader = () => (
    <View
      style={[
        styles.tableHeader,
        { flexDirection: i18n.language === "ar" ? "row-reverse" : "row" },
      ]}
    >
      <Text style={[styles.tableHeaderText, styles.dayColumn]}>
        {t("presets.day")}
      </Text>
      <Text style={[styles.tableHeaderText, styles.timeColumn]}>
        {t("presets.start_hour")}
      </Text>
      <Text style={[styles.tableHeaderText, styles.timeColumn]}>
        {t("presets.end_hour")}
      </Text>
      <Text style={[styles.tableHeaderText, styles.actionsColumn]}>
        {t("presets.actions")}
      </Text>
    </View>
  );

  const TableRow = ({ item }: { item: Preset }) => (
    <View
      style={[
        styles.tableRow,
        { flexDirection: i18n.language === "ar" ? "row-reverse" : "row" },
      ]}
    >
      <Text style={[styles.tableCellText, styles.dayColumn]}>
        {t(`presets.options.${item.day}`)}
      </Text>
      <Text style={[styles.tableCellText, styles.timeColumn]}>
        {item.start_hour}
      </Text>
      <Text style={[styles.tableCellText, styles.timeColumn]}>
        {item.end_hour}
      </Text>
      <View
        style={[
          styles.actionsColumn,
          styles.tableActions,
          { flexDirection: i18n.language === "ar" ? "row-reverse" : "row" },
        ]}
      >
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => openEditModal(item)}
        >
          <Text style={styles.editButtonText}>{t("presets.edit")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.deleteButtonText}>{t("presets.delete")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1e3a8a" />
        <Text
          style={[
            styles.loadingText,
            { textAlign: i18n.language === "ar" ? "right" : "center" },
          ]}
        >
          {t("presets.loading")}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text
          style={[
            styles.errorText,
            { textAlign: i18n.language === "ar" ? "right" : "center" },
          ]}
        >
          {t("presets.error")}
        </Text>
        <Text
          style={[
            styles.errorDescription,
            { textAlign: i18n.language === "ar" ? "right" : "center" },
          ]}
        >
          {t("presets.error_description")}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>{t("presets.retry")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <View
          style={[
            styles.header,
            { flexDirection: i18n.language === "ar" ? "row-reverse" : "row" },
          ]}
        >
          <Text style={styles.title}>{t("presets.title")}</Text>
          <TouchableOpacity style={styles.addButton} onPress={openCreateModal}>
            <Text style={styles.addButtonText}>{t("presets.add_button")}</Text>
          </TouchableOpacity>
        </View>

        {presets && presets.length > 0 ? (
          <View style={styles.tableContainer}>
            <TableHeader />
            <FlatList
              data={presets}
              renderItem={({ item }) => <TableRow item={item} />}
              keyExtractor={(item) => item._id}
              showsVerticalScrollIndicator={false}
              style={styles.tableList}
            />
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text
              style={[
                styles.emptyText,
                { textAlign: i18n.language === "ar" ? "right" : "center" },
              ]}
            >
              {t("presets.empty")}
            </Text>
            <Text
              style={[
                styles.emptyDescription,
                { textAlign: i18n.language === "ar" ? "right" : "center" },
              ]}
            >
              {t("presets.empty_description")}
            </Text>
          </View>
        )}

        {/* Modal for Create/Edit */}
        <Modal
          visible={isModalVisible}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={closeModal}
        >
          <View style={styles.modalContainer}>
            <View
              style={[
                styles.modalHeader,
                {
                  flexDirection: i18n.language === "ar" ? "row-reverse" : "row",
                },
              ]}
            >
              <TouchableOpacity onPress={closeModal}>
                <Text style={styles.cancelButton}>{t("presets.cancel")}</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {editingPreset
                  ? t("presets.edit_title")
                  : t("presets.create_title")}
              </Text>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={
                  createPresetMutation.isPending ||
                  updatePresetMutation.isPending
                }
              >
                <Text style={styles.saveButton}>{t("presets.save")}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.form}>
              <CustomDropdown
                label="Day"
                value={formData.day}
                options={DAY_OPTIONS}
                isVisible={showDayDropdown}
                onToggle={() => {
                  setShowDayDropdown(!showDayDropdown);
                  setShowStartHourDropdown(false);
                  setShowEndHourDropdown(false);
                }}
                onSelect={(day) => setFormData({ ...formData, day })}
              />

              <CustomDropdown
                label="Start Hour"
                value={formData.start_hour}
                options={START_HOUR_OPTIONS}
                isVisible={showStartHourDropdown}
                onToggle={() => {
                  setShowStartHourDropdown(!showStartHourDropdown);
                  setShowDayDropdown(false);
                  setShowEndHourDropdown(false);
                }}
                onSelect={(start_hour) =>
                  setFormData({ ...formData, start_hour })
                }
              />

              <CustomDropdown
                label="End Hour"
                value={formData.end_hour}
                options={END_HOUR_OPTIONS}
                isVisible={showEndHourDropdown}
                onToggle={() => {
                  setShowEndHourDropdown(!showEndHourDropdown);
                  setShowDayDropdown(false);
                  setShowStartHourDropdown(false);
                }}
                onSelect={(end_hour) => setFormData({ ...formData, end_hour })}
              />
            </ScrollView>
          </View>
        </Modal>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: "#e2e8f0",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1e3a8a",
  },
  addButton: {
    backgroundColor: "#1e3a8a",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  addButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },

  // Table Styles
  tableContainer: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#1e3a8a",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  tableHeaderText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
  },
  tableList: {
    flex: 1,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    alignItems: "center",
  },
  tableCellText: {
    fontSize: 14,
    color: "#374151",
    textAlign: "center",
  },
  dayColumn: {
    flex: 2,
  },
  timeColumn: {
    flex: 1.5,
  },
  actionsColumn: {
    flex: 2,
  },
  tableActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  editButton: {
    backgroundColor: "#059669",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    minWidth: 45,
  },
  editButtonText: {
    color: "white",
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  deleteButton: {
    backgroundColor: "#dc2626",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    minWidth: 35,
  },
  deleteButtonText: {
    color: "white",
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 12,
    margin: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: "#6b7280",
  },

  // Loading & Error States
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#374151",
  },
  errorText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#dc2626",
    marginBottom: 8,
  },
  errorDescription: {
    fontSize: 16,
    color: "#6b7280",
  },
  retryButton: {
    backgroundColor: "#1e3a8a",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    elevation: 4,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  retryText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    elevation: 2,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1e3a8a",
  },
  cancelButton: {
    fontSize: 16,
    color: "#6b7280",
    fontWeight: "500",
  },
  saveButton: {
    fontSize: 16,
    color: "#1e3a8a",
    fontWeight: "600",
  },
  form: {
    flex: 1,
    padding: 24,
  },

  // Custom Dropdown Styles
  inputGroup: {
    marginBottom: 24,
    zIndex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  dropdown: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#d1d5db",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 1,
  },
  dropdownText: {
    fontSize: 16,
    color: "#374151",
  },
  placeholderText: {
    color: "#9ca3af",
  },
  dropdownArrow: {
    fontSize: 12,
    color: "#6b7280",
  },
  dropdownOptions: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  dropdownOptionText: {
    fontSize: 16,
    color: "#374151",
  },
});

export default Presets;
