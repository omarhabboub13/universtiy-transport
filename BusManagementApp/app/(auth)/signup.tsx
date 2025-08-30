// app/signup.tsx
import { useRouter } from "expo-router";
import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useAuthStore } from "../utils/zustand"; // Import auth store
import { useSignup } from "@/src/hooks/useauth";

const Signup = () => {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");

  // Use the signup mutation
  const signupMutation = useSignup();

  const handleSignup = async () => {
    // Validate inputs
    if (!name.trim()) {
      Alert.alert("Error", "Please enter your full name");
      return;
    }

    if (!phone.trim()) {
      Alert.alert("Error", "Please enter your phone number");
      return;
    }

    if (!password.trim()) {
      Alert.alert("Error", "Please enter a password");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long");
      return;
    }

    try {
      // Call the signup mutation
      const response = await signupMutation.mutateAsync({
        name: name.trim(),
        phone: phone.trim(),
        password: password,
      });

  

      // Show success message
      Alert.alert("Success", "Account created successfully!", [
        {
          text: "OK",
          onPress: () => router.push("/login"), // Navigate to main app
        },
      ]);
    } catch (error: any) {
      // Handle error
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong. Please try again.";

      Alert.alert("Signup Failed", errorMessage);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>

      <TextInput
        style={styles.input}
        placeholder="Full name"
        value={name}
        onChangeText={setName}
        editable={!signupMutation.isPending}
        autoCapitalize="words"
        autoCorrect={false}
      />

      <TextInput
        style={styles.input}
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
        editable={!signupMutation.isPending}
        keyboardType="phone-pad"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!signupMutation.isPending}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TouchableOpacity
        style={[
          styles.signupButton,
          signupMutation.isPending && styles.signupButtonDisabled,
        ]}
        onPress={handleSignup}
        disabled={signupMutation.isPending}
      >
        {signupMutation.isPending ? (
          <ActivityIndicator color="#ffffff" size="small" />
        ) : (
          <Text style={styles.signupText}>Sign Up</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push("/login")}
        disabled={signupMutation.isPending}
      >
        <Text
          style={[
            styles.loginLink,
            signupMutation.isPending && styles.linkDisabled,
          ]}
        >
          Already have an account? Login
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
    textAlign: "center",
  },
  input: {
    backgroundColor: "#ffffff",
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderColor: "#d1d5db", // gray-300
    borderWidth: 1,
  },
  signupButton: {
    backgroundColor: "#2563eb", // blue-600
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
    minHeight: 48, // Ensure consistent height for loading state
  },
  signupButtonDisabled: {
    backgroundColor: "#9ca3af", // gray-400
  },
  signupText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  loginLink: {
    color: "#2563eb", // blue-600
    textAlign: "center",
    marginTop: 16,
  },
  linkDisabled: {
    color: "#9ca3af", // gray-400
  },
});

export default Signup;
