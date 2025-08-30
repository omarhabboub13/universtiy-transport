import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { timeService } from "../services/time.services";
import { CreateTimeDto, Time } from "../types/time.type";

export function useTimes() {
  return useQuery<Time[]>({
    queryKey: ["times"],
    queryFn: timeService.fetchAll,
  });
}

export function useCreateTime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTimeDto) => timeService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["times"] });
    },
  });
}

export function useUpdateTime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateTimeDto }) =>
      timeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["times"] });
    },
  });
}

export function useDeleteTime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => timeService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["times"] });
    },
  });
}
