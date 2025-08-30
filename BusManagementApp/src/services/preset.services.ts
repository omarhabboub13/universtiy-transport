import { useAuthStore } from "@/app/utils/zustand";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { CreatePresetDto, Preset } from "../types/preset.type";
import { TokenPayload } from "../types/TokenPayload";
const BASE_URL = "http://192.168.74.11:3000/preset"; // Update this if you use a proxy or have a deployed URL

export const presetService = {
  async getAll(): Promise<Preset[]> {
    const token = useAuthStore.getState().token;

    const decoded = token ? jwtDecode<TokenPayload>(token) : null;
    console.log(`${BASE_URL}'/'${decoded?.id}`);
    const res = await axios.get(`${BASE_URL}/${decoded?.id}`);

    console.log(res.data);

    return res.data;
  },

  async create(data: CreatePresetDto): Promise<Preset> {
    const token = useAuthStore.getState().token;

    const res = await axios.post(BASE_URL, data, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return res.data;
  },

  async update(id: string, data: CreatePresetDto): Promise<string> {
    const res = await axios.patch(`${BASE_URL}/${id}`, data);
    return res.data;
  },

  async remove(id: string): Promise<string> {
    const res = await axios.delete(`${BASE_URL}/${id}`);
    return res.data;
  },
};
