import axios from "axios";
import { Bus, CreateBusDto } from "../types/bus.types";

const BASE_URL = "http://192.168.74.11:3000/bus"; // Replace with your API URL

export const busService = {
  fetchAll: async (): Promise<Bus[]> => {
    const response = await axios.get(BASE_URL);
    return response.data;
  },

  create: async (data: FormData): Promise<Bus> => {
    const response = await axios.post(BASE_URL, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  async getBusById(id: string): Promise<Bus> {
    const res = await axios.get(`${BASE_URL}/${id}`);
    return res.data;
  },
  update: async (id: string, data: CreateBusDto): Promise<string> => {
    const response = await axios.patch(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  remove: async (id: string): Promise<string> => {
    const response = await axios.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  fetchWithTrips: async (): Promise<any[]> => {
    const response = await axios.get(`${BASE_URL}/with-trips`);
    return response.data;
  },
};
