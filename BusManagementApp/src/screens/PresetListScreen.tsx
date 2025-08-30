import { useState } from "react";
import { View, Text, FlatList } from "react-native";
import { usePresets } from "../hooks/usepreset";

export default function PresetListScreen() {
  const { data: presets, isLoading } = usePresets();

  return (
    <View className="flex-1 bg-gray-100 p-6">
      <Text className="text-2xl font-bold mb-4">Preset List</Text>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={presets}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-lg mb-2">
              <Text>Day: {item.day}</Text>
              <Text>Start: {item.start_hour}</Text>
              <Text>End: {item.end_hour}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}
