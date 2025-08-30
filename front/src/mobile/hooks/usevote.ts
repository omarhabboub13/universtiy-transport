import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Vote, CreateVoteDto } from "../types/vote.type";

const BASE_URL = "/api/vote";

export const voteService = {
  fetchAllVotes: async (): Promise<Vote[]> => {
    const response = await axios.get(BASE_URL);
    return response.data;
  },

  createVote: async (data: CreateVoteDto): Promise<Vote> => {
    const response = await axios.post(BASE_URL, data);
    return response.data;
  },

  updateVote: async (id: string, data: CreateVoteDto): Promise<string> => {
    const response = await axios.patch(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  deleteVote: async (id: string): Promise<string> => {
    const response = await axios.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  getVotesWithDetails: async (): Promise<Vote[]> => {
    "voteService.getVotesWithDetails: Sending GET request to",
      `${BASE_URL}/with-point-and-students`;
    const res = await axios.get(`${BASE_URL}/with-point-and-students`);
    "voteService.getVotesWithDetails: Raw response",
      JSON.stringify(res.data, null, 2);
    const votes = Array.isArray(res.data) ? res.data : [];
    "voteService.getVotesWithDetails: Processed votes", votes;
    return votes;
  },
};

// export const useVotesWithDetails = () => {
//   return useQuery<Vote[], Error>({
//     queryKey: ["votesWithDetails"],
//     queryFn: async () => {
//        ("useVotesWithDetails: Fetching votes with details...");
//       const response = await voteService.getVotesWithDetails();
//        (
//         "useVotesWithDetails: Fetched data:",
//         JSON.stringify(response, null, 2)
//       );
//       return response;
//     },
//     onError: (error: Error) => {
//       console.error("useVotesWithDetails: Error:", {
//         message: error.message,
//         stack: error.stack,
//       });
//     },
//     initialData: [],
//   });
// };

export const useDeleteVotes = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id?: string) => {
      const url = id ? `${BASE_URL}/${id}` : BASE_URL;
      "useDeleteVotes: Sending DELETE request to", url, { id };
      try {
        const response = await axios.delete(url);
        "useDeleteVotes: Response",
          {
            data: JSON.stringify(response.data, null, 2),
            status: response.status,
          };
        return response.data;
      } catch (error: any) {
        console.error("useDeleteVotes: Request failed:", {
          url,
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
        });
        throw error;
      }
    },
    onSuccess: (data) => {
      "useDeleteVotes: Success", JSON.stringify(data, null, 2);
      // Clear and invalidate cache
      queryClient.setQueryData(["votesWithDetails"], []);
      queryClient.removeQueries({ queryKey: ["votesWithDetails"] });
      queryClient.removeQueries({ queryKey: ["pointTimesWithDetails"] });
      queryClient.invalidateQueries({ queryKey: ["votesWithDetails"] });
      queryClient.invalidateQueries({ queryKey: ["pointTimesWithDetails"] });
    },
    onError: (error: any) => {
      console.error("useDeleteVotes: Mutation error:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        stack: error.stack,
      });
      throw error;
    },
  });
};
