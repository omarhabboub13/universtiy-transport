// src/services/authService.ts
import axios from "axios";
import { AuthResponse, SignInPayload, SignUpPayload } from "../types/auth.type";

const BASE_URL = "http://192.168.74.11:3000/auth";

export const authService = {
  signin: async (data: SignInPayload): Promise<AuthResponse> => {
    const response = await axios.post(`${BASE_URL}/signin`, data);
    return response.data;
  },

  signup: async (data: SignUpPayload): Promise<AuthResponse> => {
    const response = await axios.post(`${BASE_URL}/signup`, data);
    return response.data;
  },
};
