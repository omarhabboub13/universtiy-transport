import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { busService } from "../service/bus.services";
import { CreateBusDto } from "../types/bus.types";
import { Bus } from "../types/pointtime.type";

// Fetch all buses
export const useBuses = () => {
  return useQuery<Bus[]>({
    queryKey: ["buses"],
    queryFn: busService.fetchAll,
  });
};

// Create a bus
export const useCreateBus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: FormData) => busService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
  });
};

// Update a bus
export const useUpdateBus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateBusDto }) =>
      busService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
  });
};

export const useUpdatlocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateBusDto }) =>
      busService.updateBusLocation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
  });
};
// Delete a bus
export const useDeleteBus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => busService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
  });
};

// Fetch buses with trips
export const useBusesWithTrips = () => {
  return useQuery<any[]>({
    queryKey: ["busesWithTrips"],
    queryFn: busService.fetchWithTrips,
  });
};
