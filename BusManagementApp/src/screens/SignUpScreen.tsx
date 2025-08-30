import { useSignUp } from "@/src/hooks/useauth";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { RootStackParamList } from "../types/navigation"; // Adjust path as needed

export default function SignUpScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const { mutate: signUp, isLoading } = useSignUp();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const handleSignUp = () => {
    signUp({ name, phone, password });
  };

  return (
    <View className="flex-1 bg-gray-100 justify-center p-6">
      <Text className="text-3xl font-bold text-center mb-8">Sign Up</Text>
      <TextInput
        className="bg-white p-4 rounded-lg mb-4"
        placeholder="Name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        className="bg-white p-4 rounded-lg mb-4"
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <TextInput
        className="bg-white p-4 rounded-lg mb-6"
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-lg"
        onPress={handleSignUp}
        disabled={isLoading}
      >
        <Text className="text-white text-center font-semibold">
          {isLoading ? "Signing Up..." : "Sign Up"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="mt-4"
        onPress={() => navigation.navigate("Login")}
      >
        <Text className="text-blue-500 text-center">
          Already have an account? Login
        </Text>
      </TouchableOpacity>
    </View>
  );
}
