import { Driver } from "@/src/types/driver.types";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!phone.trim()) {
      Alert.alert("Error", "Phone number is required");
      return;
    }

    // Basic phone validation
    const phoneRegex = /^[0-9+\-\s()]+$/;
    if (!phoneRegex.test(phone.trim())) {
      Alert.alert("Error", "Please enter a valid phone number");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post<Driver>(
        "http://192.168.74.11:3000/driver/driver-login",
        { phone: phone.trim() }
      );

      const driver = res.data;

      if (driver.isActive) {
        Alert.alert(
          "Login Successful",
          `Welcome back, ${driver.name || "Driver"}!`,
          [
            {
              text: "Continue",
              onPress: () =>
                router.push({
                  pathname: "/homepage",
                  params: { driver: JSON.stringify(driver) },
                }),
            },
          ]
        );
      } else {
        Alert.alert(
          "Access Denied",
          "Your account is not active. Please contact your administrator."
        );
      }
    } catch (err: any) {
      console.error("Login error:", err);
      Alert.alert(
        "Login Failed",
        err?.response?.data?.message ||
          "Unable to connect to server. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatPhoneNumber = (text: string) => {
    // Remove all non-numeric characters except +
    const cleaned = text.replace(/[^\d+]/g, "");
    setPhone(cleaned);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" backgroundColor="#1e3a8a" />

      {/* Background Design */}
      <View style={styles.backgroundShape} />
      <View style={styles.backgroundShape2} />

      {/* Header Section */}
      <View style={styles.headerSection}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>🚌</Text>
        </View>
        <Text style={styles.title}>Driver Login</Text>
        <Text style={styles.subtitle}>
          Enter your phone number to access your trips
        </Text>
      </View>

      {/* Login Form */}
      <View style={styles.formContainer}>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Phone Number</Text>
          <View
            style={[
              styles.inputWrapper,
              focused && styles.inputFocused,
              phone.length > 0 && styles.inputFilled,
            ]}
          >
            <Text style={styles.inputIcon}>📱</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#94a3b8"
              value={phone}
              onChangeText={formatPhoneNumber}
              keyboardType="phone-pad"
              autoCapitalize="none"
              autoCorrect={false}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              editable={!loading}
            />
          </View>
        </View>

        {/* Login Button */}
        <TouchableOpacity
          style={[
            styles.loginButton,
            loading && styles.buttonDisabled,
            phone.length === 0 && styles.buttonInactive,
          ]}
          onPress={handleLogin}
          disabled={loading || phone.length === 0}
          activeOpacity={0.8}
        >
          {loading ? (
            <View style={styles.buttonContent}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.buttonText}>Logging in...</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>

        {/* Help Section */}
        <View style={styles.helpSection}>
          <Text style={styles.helpText}>Having trouble logging in?</Text>
          <TouchableOpacity
            style={styles.helpButton}
            onPress={() =>
              Alert.alert(
                "Contact Support",
                "Please contact your fleet manager or call support at:\n\n📞 +1-555-SUPPORT\n📧 support@busfleet.com"
              )
            }
          >
            <Text style={styles.helpButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Bus Fleet Management System</Text>
        <Text style={styles.versionText}>v1.0.0</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  backgroundShape: {
    position: "absolute",
    top: -100,
    right: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#1e3a8a",
    opacity: 0.1,
  },
  backgroundShape2: {
    position: "absolute",
    bottom: -50,
    left: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#1e3a8a",
    opacity: 0.05,
  },
  headerSection: {
    alignItems: "center",
    paddingTop: 80,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#1e3a8a",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoText: {
    fontSize: 36,
    color: "#fff",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 24,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputContainer: {
    marginBottom: 32,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputFocused: {
    borderColor: "#1e3a8a",
    shadowColor: "#1e3a8a",
    shadowOpacity: 0.1,
  },
  inputFilled: {
    borderColor: "#10b981",
  },
  inputIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#1f2937",
    paddingVertical: 16,
  },
  loginButton: {
    backgroundColor: "#1e3a8a",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 24,
  },
  buttonDisabled: {
    backgroundColor: "#94a3b8",
  },
  buttonInactive: {
    backgroundColor: "#cbd5e1",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 8,
  },
  helpSection: {
    alignItems: "center",
    paddingVertical: 20,
  },
  helpText: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 12,
  },
  helpButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  helpButtonText: {
    fontSize: 14,
    color: "#1e3a8a",
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  footer: {
    alignItems: "center",
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 12,
    color: "#9ca3af",
    textAlign: "center",
    marginBottom: 4,
  },
  versionText: {
    fontSize: 10,
    color: "#d1d5db",
    textAlign: "center",
  },
});
