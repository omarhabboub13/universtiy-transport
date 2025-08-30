import axios from "axios";
import {
  CreatePointTimeDto,
  PointTime,
  PointTimeDetailsResponse,
  PointTimeWithDetails,
} from "../types/pointtime.type";

// Extended type for previous-day trips (with optional busId)
export interface PreviousPointTime {
  _id: string;
  pointId: string;
  timeId: string;
  busId?: string;
}

const BASE_URL = "http://192.168.74.11:3000/point-time"; // Adjust to match your backend URL

export const pointTimeService = {
  async fetchAll(): Promise<PointTime[]> {
    const res = await axios.get<PointTime[]>(BASE_URL);
    return res.data
      .filter((item: any) => item.pointId && item.timeId)
      .map((item: any) => ({
        _id: item._id,
        pointId: item.pointId,
        timeId: item.timeId,
        busId: item.busId || undefined,
        isRunning: item.isRunning,
      }));
  },

  async fetchWithDetails(): Promise<PointTimeDetailsResponse> {
    const res = await axios.get<PointTimeDetailsResponse>(
      `${BASE_URL}/withdetails`
    );
    console.log("raw response:", res.data);

    const { votes, buses, point_times } = res.data;

    if (!votes || !buses || !point_times) {
      throw new Error("Invalid response structure from /withdetails");
    }

    return { votes, buses, point_times };
  },

  async create(data: CreatePointTimeDto): Promise<PointTime> {
    const res = await axios.post<PointTime>(BASE_URL, data);
    return {
      _id: res.data._id,
      pointId: res.data.pointId,
      timeId: res.data.timeId,
      busId: res.data.busId || undefined,
      isRunning: res.data.isRunning,
    };
  },
  updateIsRunning(id: string, body: CreatePointTimeDto) {
    return axios.patch(`${BASE_URL}/${id}/isRunning`, body);
  },

  async createMany(dtos: CreatePointTimeDto[]): Promise<
    {
      success: boolean;
      data?: any;
      error?: string;
      dto?: CreatePointTimeDto;
    }[]
  > {
    const res = await axios.post<
      {
        success: boolean;
        data?: any;
        error?: string;
        dto?: CreatePointTimeDto;
      }[]
    >(`${BASE_URL}/many`, dtos);
    return res.data;
  },

  async update(id: string, data: CreatePointTimeDto): Promise<PointTime> {
    const res = await axios.patch<PointTime>(`${BASE_URL}/${id}`, data);
    return {
      _id: res.data._id,
      pointId: res.data.pointId,
      timeId: res.data.timeId,
      busId: res.data.busId || undefined,
      isRunning: res.data.isRunning,
    };
  },

  async remove(id: string): Promise<string> {
    const res = await axios.delete<string>(`${BASE_URL}/${id}`);
    return res.data;
  },

  async updateBusAssignment(
    id: string,
    data: { busId: string }
  ): Promise<PointTime> {
    console.log(`Sending PATCH to ${BASE_URL}/bus/${id} with data:`, data);
    try {
      const res = await axios.patch<PointTime>(`${BASE_URL}/bus/${id}`, data);
      console.log(`Response for pointTimeId ${id}:`, res.data);
      return {
        _id: res.data._id,
        pointId: res.data.pointId,
        timeId: res.data.timeId,
        busId: res.data.busId || undefined,
        isRunning: res.data.isRunning,
      };
    } catch (error: any) {
      console.error(
        `Error updating pointTimeId ${id}:`,
        error.response?.data || error.message
      );
      throw error;
    }
  },

  // ✅ Fetch yesterday's trips and unwrap ObjectIds
  fetchPreviousDayTrips: async (): Promise<PointTimeWithDetails[]> => {
    const res = await axios.get<PointTimeWithDetails[]>(`${BASE_URL}/previous`);
    return res.data.map((item: any) => ({
      _id: item._id?.$oid ?? item._id,
      pointId: item.pointId?.$oid ?? item.pointId,
      timeId: item.timeId?.$oid ?? item.timeId,
      date: item.date,
      busId: item.busId?.$oid ?? item.busId,
      isRunning: item.isRunning,
    }));
  },
};
