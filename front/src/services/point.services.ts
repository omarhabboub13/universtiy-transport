import axios from "axios";
import {
  Point,
  CreatePointPayload,
  UpdatePointPayload,
} from "../types/points.type";

const BASE_URL = "http://localhost:3000/points"; // Adjust IP if needed

export const getAllPoints = async (): Promise<Point[]> => {
  const { data } = await axios.get(BASE_URL);
  return data;
};

export const getPointById = async (id: string): Promise<Point> => {
  const { data } = await axios.get(`${BASE_URL}/${id}`);
  return data;
};

export const createPoint = async (
  payload: CreatePointPayload
): Promise<Point> => {
  const { data } = await axios.post(BASE_URL, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
};

export const updatePoint = async (
  id: string,
  payload: UpdatePointPayload
): Promise<Point> => {
  const { data } = await axios.patch(`${BASE_URL}/${id}`, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
};

export const deletePoint = async (id: string): Promise<Point> => {
  const { data } = await axios.delete(`${BASE_URL}/${id}`);
  return data;
};
