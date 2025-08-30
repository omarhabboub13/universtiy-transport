import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useStudents, useCreateStudent } from "../hooks/usestudent";
import { CreateStudentDto } from "../types/student.type";

export default function StudentListScreen() {
  const { data: students, isLoading } = useStudents();
  const { mutate: createStudent } = useCreateStudent();
  const [studentData, setStudentData] = useState<CreateStudentDto>({
    name: "",
    phone: "",
    password: "",
  });

  const handleCreateStudent = () => {
    createStudent(studentData);
  };

  return (
    <View className="flex-1 bg-gray-100 p-6">
      <Text className="text-2xl font-bold mb-4">Student List</Text>
      <TextInput
        className="bg-white p-4 rounded-lg mb-2"
        placeholder="Name"
        value={studentData.name}
        onChangeText={(text) => setStudentData({ ...studentData, name: text })}
      />
      <TextInput
        className="bg-white p-4 rounded-lg mb-2"
        placeholder="Phone"
        value={studentData.phone}
        onChangeText={(text) => setStudentData({ ...studentData, phone: text })}
        keyboardType="phone-pad"
      />
      <TextInput
        className="bg-white p-4 rounded-lg mb-2"
        placeholder="Password"
        value={studentData.password}
        onChangeText={(text) =>
          setStudentData({ ...studentData, password: text })
        }
        secureTextEntry
      />
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-lg mb-4"
        onPress={handleCreateStudent}
      >
        <Text className="text-white text-center font-semibold">
          Add Student
        </Text>
      </TouchableOpacity>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-lg mb-2">
              <Text className="font-semibold">{item.name}</Text>
              <Text>Phone: {item.phone}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}
