// hooks/useAssignBuses.ts
import { useMutation } from "@tanstack/react-query";
import { assignBuses } from "../services/algorithm.services";

export const useAssignBuses = () => {
  return useMutation({
    mutationFn: assignBuses,
  });
};
