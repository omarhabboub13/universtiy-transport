// src/hooks/useVote.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { voteService } from "../services/vote.services";
import { CreateVoteDto, Vote } from "../types/vote.types";

// Fetch all votes
export const useVotes = () => {
  return useQuery<Vote[]>({
    queryKey: ["votes"],
    queryFn: voteService.fetchAllVotes,
  });
};
export const useHasStudentVoted = () => {
  return useQuery({
    queryKey: ["hasVoted"],
    queryFn: voteService.getVoteByStudentId,
  });
};
// Create a vote
export const useCreateVote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: voteService.createVote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["votes"] });
      queryClient.invalidateQueries({ queryKey: ["votes-with-details"] });
    },
  });
};

// Update a vote
export const useUpdateVote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateVoteDto }) =>
      voteService.updateVote(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["votes"] });
      queryClient.invalidateQueries({ queryKey: ["votes-with-details"] });
    },
  });
};

// Delete a vote
export const useDeleteVote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => voteService.deleteVote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["votes"] });
      queryClient.invalidateQueries({ queryKey: ["votes-with-details"] });
    },
  });
};

// Get votes with point and student details
export const useVotesWithDetails = () => {
  return useQuery({
    queryKey: ["votes-with-details"],
    queryFn: voteService.getVotesWithDetails,
  });
};
