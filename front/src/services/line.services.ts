import axios from "axios";
import {
  Line,
  LineWithPoints,
  CreateLinePayload,
  UpdateLinePayload,
} from "../types/line.type";

// Use the proxy path instead of the full URL
const BASE_URL = "/api/lines";

export const getAllLines = async (): Promise<Line[]> => {
  const { data } = await axios.get(BASE_URL);
  return data;
};

export const getLinesWithPoints = async (): Promise<LineWithPoints[]> => {
  const { data } = await axios.get(`${BASE_URL}/withpoints`);
  return data;
};

export const createLine = async (payload: CreateLinePayload): Promise<Line> => {
  const { data } = await axios.post(BASE_URL, payload);
  return data;
};

export const updateLine = async (
  id: string,
  payload: UpdateLinePayload
): Promise<Line> => {
  const { data } = await axios.patch(`${BASE_URL}/${id}`, payload);
  return data;
};

export const deleteLine = async (id: string): Promise<Line> => {
  const { data } = await axios.delete(`${BASE_URL}/${id}`);
  return data;
};
