import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllPoints,
  createPoint,
  updatePoint,
  deletePoint,
} from "../services/point.services";
import {
  Point,
  CreatePointPayload,
  UpdatePointPayload,
} from "../types/points.type";

export const usePoints = () => {
  const queryClient = useQueryClient();

  const {
    data: points,
    isLoading,
    isError,
    refetch,
  } = useQuery<Point[]>({
    queryKey: ["points"],
    queryFn: getAllPoints,
  });

  const createPointMutation = useMutation({
    mutationFn: (payload: CreatePointPayload) => createPoint(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["points"] });
    },
  });

  const updatePointMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdatePointPayload;
    }) => updatePoint(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["points"] });
    },
  });

  const deletePointMutation = useMutation({
    mutationFn: (id: string) => deletePoint(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["points"] });
    },
  });

  return {
    points,
    isLoading,
    isError,
    refetch,
    createPoint: createPointMutation.mutate,
    updatePoint: updatePointMutation.mutate,
    deletePoint: deletePointMutation.mutate,
    isCreating: createPointMutation.isPending,
    isUpdating: updatePointMutation.isPending,
    isDeleting: deletePointMutation.isPending,
  };
};
