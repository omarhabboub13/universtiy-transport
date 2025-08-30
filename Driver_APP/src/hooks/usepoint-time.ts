import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { pointTimeService } from "../service/pointtime.services";
import { PointTime, PointTimeDetailsResponse, CreatePointTimeDto, PointTimeWithDetails } from "../types/pointtime.type";


// Fetch basic point-times
export const usePointTimes = () => {
  return useQuery<PointTime[]>({
    queryKey: ["point-times"],
    queryFn: pointTimeService.fetchAll,
  });
};

// Fetch point-times with votes and buses
export const usePointTimesWithDetails = () => {
  return useQuery<PointTimeDetailsResponse>({
    queryKey: ["point-times-with-details"],
    queryFn: pointTimeService.fetchWithDetails,
  });
};

// Create new point-time
export const useCreatePointTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePointTimeDto) => pointTimeService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["point-times"] });
      queryClient.invalidateQueries({ queryKey: ["point-times-with-details"] });
    },
  });
};

export const useUpdateIsRunning = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreatePointTimeDto }) =>
      pointTimeService.updateIsRunning(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["point-times"] });
      queryClient.invalidateQueries({ queryKey: ["point-times-with-details"] });
    },
  });
};

// Update existing point-time
export const useUpdatePointTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreatePointTimeDto }) =>
      pointTimeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["point-times"] });
      queryClient.invalidateQueries({ queryKey: ["point-times-with-details"] });
    },
  });
};

// Delete point-time
export const useDeletePointTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => pointTimeService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["point-times"] });
      queryClient.invalidateQueries({ queryKey: ["point-times-with-details"] });
    },
  });
};

// Assign bus to a point-time
export const useUpdateBusAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, busId }: { id: string; busId: string }) =>
      pointTimeService.updateBusAssignment(id, { busId }),
    onSuccess: (_, variables) => {
      console.log(`Bus assigned to pointTimeId ${variables.id}`);
      queryClient.invalidateQueries({ queryKey: ["point-times"] });
      queryClient.invalidateQueries({ queryKey: ["point-times-with-details"] });
    },
    onError: (error, variables) => {
      console.error(
        `Error assigning bus to pointTimeId ${variables.id}:`,
        error
      );
    },
  });
};
export const usePreviousDayTrips = () => {
  return useQuery<PointTimeWithDetails[], Error>({
    queryKey: ["previousDayTrips"],
    queryFn: pointTimeService.fetchPreviousDayTrips,
    staleTime: 1000 * 60 * 5, // cache for 5 minutes
  });
};
export const useCreateManyPointTimes = () => {
  const queryClient = useQueryClient();

  return useMutation<
    {
      success: boolean;
      data?: any;
      error?: string;
      dto?: CreatePointTimeDto;
    }[],
    Error,
    CreatePointTimeDto[]
  >({
    mutationFn: pointTimeService.createMany,
    onSuccess: () => {
      // Invalidate any queries that depend on point-times
      queryClient.invalidateQueries({ queryKey: ["pointTimes"] });
    },
  });
};
