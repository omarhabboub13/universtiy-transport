import { busService } from "@/src/services/bus.services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bus, CreateBusDto } from "../types/bus.types";

export const useBuses = () => {
  return useQuery<Bus[]>({
    queryKey: ["buses"],
    queryFn: busService.fetchAll,
  });
};

export const useCreateBus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: FormData) => busService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
  });
};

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

export const useDeleteBus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => busService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
  });
};
export const useBusById = (id: string) => {
  return useQuery<Bus>({
    queryKey: ["bus", id],
    queryFn: () => busService.getBusById(id),
    enabled: !!id, // only fetch if ID exists
  });
};
export const useBusesWithTrips = () => {
  return useQuery<any[]>({
    queryKey: ["busesWithTrips"],
    queryFn: busService.fetchWithTrips,
  });
};
