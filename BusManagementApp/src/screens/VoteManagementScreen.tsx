import React, { useState, useEffect } from "react";
import { View, Text, FlatList, Button, TextInput } from "react-native";
import { voteService } from "../hooks/usevote";
import { Vote, CreateVoteDto } from "../types";

const VoteManagementScreen = () => {
  const [votes, setVotes] = useState<Vote[]>([]);
  const [newVote, setNewVote] = useState<CreateVoteDto>({
    point_timeId: "",
    studentId: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVotes();
  }, []);

  const fetchVotes = async () => {
    setLoading(true);
    try {
      const data = await voteService.fetchAllVotes();
      setVotes(data);
    } catch (error) {
      console.error("Error fetching votes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVote = async () => {
    try {
      const vote = await voteService.createVote(newVote);
      setVotes([...votes, vote]);
      setNewVote({ point_timeId: "", studentId: "" });
    } catch (error) {
      console.error("Error creating vote:", error);
    }
  };

  const renderItem = ({ item }: { item: Vote }) => (
    <View>
      <Text>Point Time ID: {item.point_timeId}</Text>
      <Text>Student ID: {item.studentId}</Text>
      <Button title="Delete" onPress={() => handleDeleteVote(item._id || "")} />
    </View>
  );

  const handleDeleteVote = async (id: string) => {
    try {
      await voteService.deleteVote(id);
      setVotes(votes.filter((vote) => vote._id !== id));
    } catch (error) {
      console.error("Error deleting vote:", error);
    }
  };

  return (
    <View>
      <Text>Vote Management</Text>
      <TextInput
        placeholder="Point Time ID"
        value={newVote.point_timeId}
        onChangeText={(text) => setNewVote({ ...newVote, point_timeId: text })}
      />
      <TextInput
        placeholder="Student ID"
        value={newVote.studentId}
        onChangeText={(text) => setNewVote({ ...newVote, studentId: text })}
      />
      <Button title="Add Vote" onPress={handleCreateVote} disabled={loading} />
      <FlatList
        data={votes}
        renderItem={renderItem}
        keyExtractor={(item) => item._id || ""}
      />
    </View>
  );
};

export default VoteManagementScreen;
