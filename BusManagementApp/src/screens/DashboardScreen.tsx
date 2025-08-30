import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Text, TouchableOpacity, View } from "react-native";
import { RootTabParamList } from "../types/navigation";


export default function DashboardScreen() {
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();

  return (
    <View className="flex-1 bg-gray-100 p-6">
      <Text className="text-3xl font-bold text-center mb-8">Dashboard</Text>
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-lg mb-4"
        onPress={() => navigation.navigate("buses")}
      >
        <Text className="text-white text-center font-semibold">
          Manage Buses
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-lg mb-4"
        onPress={() => navigation.navigate("students")}
      >
        <Text className="text-white text-center font-semibold">
          Manage Students
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-lg mb-4"
        onPress={() => navigation.navigate("presets")}
      >
        <Text className="text-white text-center font-semibold">
          Manage Presets
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-lg"
        onPress={() => navigation.navigate("vote")}
      >
        <Text className="text-white text-center font-semibold">
          Manage Votes
        </Text>
      </TouchableOpacity>
    </View>
  );
}
