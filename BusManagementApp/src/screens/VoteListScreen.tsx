import { FlatList, Text, View } from "react-native";
import { useVotesWithDetails } from "../hooks/usevote";

export default function VoteListScreen() {
  const { data: votes, isLoading } = useVotesWithDetails();

  return (
    <View className="flex-1 bg-gray-100 p-6">
      <Text className="text-2xl font-bold mb-4">Vote List</Text>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={votes}
          keyExtractor={(item) => item._id || Math.random().toString()}
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-lg mb-2">
              <Text>Point Time ID: {item.point_timeId}</Text>
              <Text>Student ID: {item.studentId}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}
