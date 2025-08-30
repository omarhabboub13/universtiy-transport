import axios from "axios";
import { Bus, CreateBusDto } from "../types/bus.types";

const BASE_URL = "http://192.168.74.11:3000/bus";

export const busService = {
  async fetchAll(): Promise<Bus[]> {
    const res = await axios.get<Bus[]>(BASE_URL);
    return res.data.map((item) => ({
      _id: item._id,
      number: item.number,
      plateNumber: item.plateNumber,
      photo: item.photo,
      state: item.state,
      currentLocationX: item.currentLocationX,
      currentLocationY: item.currentLocationY,
      maxCapacity: item.maxCapacity,
    }));
  },

  async create(data: FormData): Promise<Bus> {
    const res = await axios.post<Bus>(BASE_URL, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },

  async update(id: string, data: CreateBusDto): Promise<Bus> {
    const res = await axios.patch<Bus>(`${BASE_URL}/${id}`, data);
    return res.data;
  },

  async updateBusLocation(id: string, updated: CreateBusDto): Promise<Bus> {
    const res = await axios.patch<Bus>(
      `${BASE_URL}/${id}/updatelocation`,
      updated
    );
    return res.data;
  },

  async remove(id: string): Promise<string> {
    const res = await axios.delete<string>(`${BASE_URL}/${id}`);
    return res.data;
  },

  async fetchWithTrips(): Promise<any[]> {
    const res = await axios.get<any[]>(`${BASE_URL}/withtrips`);
    return res.data;
  },
};
