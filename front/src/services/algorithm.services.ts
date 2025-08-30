// services/algorithm.services.ts
import axios from "axios";

export const assignBuses = async (data: {
  votes: any[];
  buses: any[];
  point_times: any[];
}) => {
  const response = await axios.post(
    "http://localhost:5000/api/ortools-assign-buses",
    data
  );
  return response.data;
};
