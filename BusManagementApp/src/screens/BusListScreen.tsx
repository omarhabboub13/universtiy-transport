import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useBuses, useCreateBus } from "../hooks/bus.hooks";
import { CreateBusDto } from "../types/bus.types";

export default function BusListScreen() {
  const { data: buses, isLoading } = useBuses();
  const { mutate: createBus } = useCreateBus();
  const [busData, setBusData] = useState<CreateBusDto>({
    number: "",
    plateNumber: "",
    capacity: 0,
    state: "active",
    currentLocationX: 0,
    currentLocationY: 0,
  });

  const handleCreateBus = () => {
    const formData = new FormData();
    formData.append("number", busData.number);
    formData.append("plateNumber", busData.plateNumber);
    formData.append("capacity", busData.capacity.toString());
    formData.append("state", busData.state);
    formData.append("currentLocationX", busData.currentLocationX.toString());
    formData.append("currentLocationY", busData.currentLocationY.toString());
    createBus(formData);
  };

  return (
    <View className="flex-1 bg-gray-100 p-6">
      <Text className="text-2xl font-bold mb-4">Bus List</Text>
      <TextInput
        className="bg-white p-4 rounded-lg mb-2"
        placeholder="Bus Number"
        value={busData.number}
        onChangeText={(text) => setBusData({ ...busData, number: text })}
      />
      <TextInput
        className="bg-white p-4 rounded-lg mb-2"
        placeholder="Plate Number"
        value={busData.plateNumber}
        onChangeText={(text) => setBusData({ ...busData, plateNumber: text })}
      />
      <TextInput
        className="bg-white p-4 rounded-lg mb-2"
        placeholder="Capacity"
        value={busData.capacity.toString()}
        onChangeText={(text) =>
          setBusData({ ...busData, capacity: parseInt(text) || 0 })
        }
        keyboardType="numeric"
      />
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-lg mb-4"
        onPress={handleCreateBus}
      >
        <Text className="text-white text-center font-semibold">Add Bus</Text>
      </TouchableOpacity>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={buses}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-lg mb-2">
              <Text className="font-semibold">{item.number}</Text>
              <Text>Plate: {item.plateNumber}</Text>
              <Text>Capacity: {item.capacity}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}
