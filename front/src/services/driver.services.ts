import axios from "axios";
import {
  Driver,
  CreateDriverPayload,
  UpdateDriverPayload,
} from "../types/driver.types";

const BASE_URL = "http://localhost:3000/driver";

export const getAllDrivers = async (): Promise<Driver[]> => {
  const { data } = await axios.get(BASE_URL);
  return data;
};

export const createDriver = async (
  payload: CreateDriverPayload
): Promise<Driver> => {
  const { data } = await axios.post(BASE_URL, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
};

export const updateDriver = async (
  id: string,
  payload: UpdateDriverPayload
): Promise<Driver> => {
  const { data } = await axios.patch(`${BASE_URL}/${id}`, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
};

export const deleteDriver = async (id: string): Promise<Driver> => {
  const { data } = await axios.delete(`${BASE_URL}/${id}`);
  return data;
};

export const getDriversWithBus = async (): Promise<Driver[]> => {
  const { data } = await axios.get(`${BASE_URL}/withbus`);
  return data;
};
