// stores/driverStore.ts
import { create } from "zustand";

interface DriverStore {
  driverId: string | null;
  setDriverId: (id: string) => void;
  clearDriverId: () => void;
}

export const useDriverStore = create<DriverStore>((set) => ({
  driverId: null,
  setDriverId: (id) => set({ driverId: id }),
  clearDriverId: () => set({ driverId: null }),
}));
