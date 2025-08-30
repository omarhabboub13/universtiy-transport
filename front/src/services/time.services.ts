import axios from "axios";
import { CreateTimeDto, Time } from "../types/time.type";

const BASE_URL = "http://localhost:3000/times"; // adjust base URL if needed

export const timeService = {
  async fetchAll(): Promise<Time[]> {
    const res = await axios.get(BASE_URL);
    return res.data
      .filter((item: any) => item.time) // filter out invalid entries
      .map((item: any) => ({
        _id: item._id,
        times: item.time,
      }));
  },
  async create(data: CreateTimeDto): Promise<Time> {
    const res = await axios.post(BASE_URL, data);

    return {
      _id: res.data._id,
      times: res.data.time,
    };
  },
  async update(id: string, data: CreateTimeDto): Promise<string> {
    const res = await axios.patch(`${BASE_URL}/${id}`, data);
    return res.data;
  },

  async remove(id: string): Promise<string> {
    const res = await axios.delete(`${BASE_URL}/${id}`);
    return res.data;
  },
};
