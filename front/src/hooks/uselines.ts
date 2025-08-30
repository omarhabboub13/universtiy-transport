import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllLines,
  getLinesWithPoints,
  createLine,
  updateLine,
  deleteLine,
} from "../services/line.services";
import {
  Line,
  LineWithPoints,
  CreateLinePayload,
  UpdateLinePayload,
} from "../types/line.type";

export const useLines = () => {
  const queryClient = useQueryClient();

  const {
    data: lines,
    isLoading,
    isError,
    refetch,
  } = useQuery<Line[]>({
    queryKey: ["lines"],
    queryFn: getAllLines,
  });

  const createLineMutation = useMutation({
    mutationFn: (payload: CreateLinePayload) => createLine(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lines"] });
    },
  });

  const updateLineMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateLinePayload }) =>
      updateLine(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lines"] });
    },
  });

  const deleteLineMutation = useMutation({
    mutationFn: (id: string) => deleteLine(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lines"] });
    },
  });

  return {
    lines,
    isLoading,
    isError,
    refetch,
    createLine: createLineMutation.mutate,
    updateLine: updateLineMutation.mutate,
    deleteLine: deleteLineMutation.mutate,
    isCreating: createLineMutation.isPending,
    isUpdating: updateLineMutation.isPending,
    isDeleting: deleteLineMutation.isPending,
  };
};

export const useLinesWithPoints = () => {
  return useQuery<LineWithPoints[]>({
    queryKey: ["linesWithPoints"],
    queryFn: getLinesWithPoints,
  });
};
