import axios from "axios";
import { CreatePresetDto, Preset } from "../types/preset.type";

const BASE_URL = "http://localhost:3000/preset"; // Update this if you use a proxy or have a deployed URL

export const presetService = {
  async getAll(): Promise<Preset[]> {
    const res = await axios.get(BASE_URL);
    return res.data;
  },

  async create(data: CreatePresetDto): Promise<Preset> {
    const res = await axios.post(BASE_URL, data);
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
