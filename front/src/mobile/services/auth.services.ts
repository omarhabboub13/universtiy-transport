import axios from "axios";
import { SignInPayload, SignUpPayload, AuthResponse } from "../types/auth.type";

const BASE_URL = `${import.meta.env.VITE_API_URL}/auth`; // make sure VITE_API_URL is defined

export const authService = {
  async signIn(payload: SignInPayload): Promise<AuthResponse> {
    const response = await axios.post<AuthResponse>(
      `${BASE_URL}/signin`,
      payload
    );
    return response.data;
  },

  async signUp(payload: SignUpPayload): Promise<string> {
    const response = await axios.post(`${BASE_URL}/signup`, payload);
    return response.data;
  },
};
