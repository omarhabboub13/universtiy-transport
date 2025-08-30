import { useSignin } from "@/src/hooks/useauth";
import { AuthResponse } from "@/src/types/auth.type";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  I18nManager,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../utils/zustand";
import "../../src/i18n"; // Import i18n configuration

const Login = () => {
  const { t, i18n } = useTranslation();
  const user = useSignin();
  const router = useRouter();
  const [Phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const setAuth = useAuthStore((state) => state.setAuth); // ✅ get setter

  // Handle RTL layout based on language
  useEffect(() => {
    const isRTL = i18n.language === "ar";
    I18nManager.forceRTL(isRTL);
  }, [i18n.language]);

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.title,
          { textAlign: i18n.language === "ar" ? "right" : "center" },
        ]}
      >
        {t("login.title")}
      </Text>
      <TextInput
        style={[
          styles.input,
          { textAlign: i18n.language === "ar" ? "right" : "left" },
        ]}
        placeholder={t("login.phone_placeholder")}
        value={Phone}
        onChangeText={setPhone}
      />
      <TextInput
        style={[
          styles.input,
          { textAlign: i18n.language === "ar" ? "right" : "left" },
        ]}
        placeholder={t("login.password_placeholder")}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity
        style={styles.loginButton}
        onPress={async () => {
          try {
            const User: AuthResponse = await user.mutateAsync({
              phone: Phone,
              password: password,
            });

            if (User?.user?.isActive) {
              // ✅ Save to Zustand
              setAuth(User.user.name, User.token);
              console.log("User is active and logged in");
              router.push("/home");
            } else {
              console.log("User not active or unauthorized");
              alert(t("login.error_unauthorized"));
            }
          } catch (error) {
            console.error("Login error:", error);
            alert(t("login.error_network"));
          }
        }}
      >
        <Text style={styles.loginText}>{t("login.button")}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push("/signup")}>
        <Text
          style={[
            styles.signupText,
            { textAlign: i18n.language === "ar" ? "right" : "center" },
          ]}
        >
          {t("login.signup_prompt")}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6", // gray-100
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1e3a8a", // blue-900
    marginBottom: 24,
  },
  input: {
    backgroundColor: "#ffffff",
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderColor: "#d1d5db", // gray-300
    borderWidth: 1,
  },
  loginButton: {
    backgroundColor: "#2563eb", // blue-600
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
  },
  loginText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  signupText: {
    color: "#2563eb", // blue-600
    marginTop: 16,
  },
});

export default Login;
