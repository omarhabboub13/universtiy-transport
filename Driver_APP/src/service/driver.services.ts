import {
  CreateDriverPayload,
  Driver,
  UpdateDriverPayload,
} from "@/src/types/driver.types";
import axios from "axios";

const BASE_URL = "http://192.168.74.11:3000/driver";

export const getAllDrivers = async (): Promise<Driver[]> => {
  const { data } = await axios.get<Driver[]>(BASE_URL);
  return data;
};

export const createDriver = async (
  payload: CreateDriverPayload
): Promise<Driver> => {
  const { data } = await axios.post<Driver>(BASE_URL, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
};

export const updateDriver = async (
  id: string,
  payload: UpdateDriverPayload
): Promise<Driver> => {
  const { data } = await axios.patch<Driver>(`${BASE_URL}/${id}`, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
};

export const deleteDriver = async (id: string): Promise<Driver> => {
  const { data } = await axios.delete<Driver>(`${BASE_URL}/${id}`);
  return data;
};

export const getDriversWithBus = async (): Promise<Driver[]> => {
  const { data } = await axios.get<Driver[]>(`${BASE_URL}/withbus`);
  return data;
};
