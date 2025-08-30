import axios from "axios";
import { Vote, CreateVoteDto } from "../types/vote.type";

const BASE_URL = "http://localhost:3000/vote";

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
  getVotesWithDetails: async () => {
    const res = await axios.get(`${BASE_URL}/with-point-and-students`);
    "Raw vote details response:", res.data;
    return res.data;
  },
};
