import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { presetService } from "../services/preset.services";
import { CreatePresetDto } from "../types/preset.type";

export const usePresets = () => {
  return useQuery({
    queryKey: ["presets"],
    queryFn: presetService.getAll,
  });
};

export const useCreatePreset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: presetService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["presets"] });
    },
  });
};

export const useUpdatePreset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreatePresetDto }) =>
      presetService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["presets"] });
    },
  });
};

export const useDeletePreset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => presetService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["presets"] });
    },
  });
};
