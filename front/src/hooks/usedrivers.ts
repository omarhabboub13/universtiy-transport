import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
  getDriversWithBus,
} from "../services/driver.services";
import {
  Driver,
  CreateDriverPayload,
  UpdateDriverPayload,
} from "../types/driver.types";

export const useDrivers = () => {
  const queryClient = useQueryClient();

  const {
    data: drivers,
    isLoading,
    isError,
    refetch,
  } = useQuery<Driver[]>({
    queryKey: ["drivers"],
    queryFn: getAllDrivers,
  });

  const createDriverMutation = useMutation({
    mutationFn: (payload: CreateDriverPayload) => createDriver(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
    },
  });

  const updateDriverMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateDriverPayload;
    }) => updateDriver(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
    },
  });

  const deleteDriverMutation = useMutation({
    mutationFn: (id: string) => deleteDriver(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
    },
  });

  return {
    drivers,
    isLoading,
    isError,
    refetch,
    createDriver: createDriverMutation.mutate,
    updateDriver: updateDriverMutation.mutate,
    deleteDriver: deleteDriverMutation.mutate,
    isCreating: createDriverMutation.isPending,
    isUpdating: updateDriverMutation.isPending,
    isDeleting: deleteDriverMutation.isPending,
  };
};

export const useDriversWithBus = () => {
  return useQuery<Driver[]>({
    queryKey: ["drivers-with-bus"],
    queryFn: getDriversWithBus,
  });
};
