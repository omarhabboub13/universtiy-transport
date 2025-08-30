// utils/authStore.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage"; // ✅

interface AuthState {
  name: string | null;
  token: string | null;
  setAuth: (name: string, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      name: null,
      token: null,
      setAuth: (name, token) => set({ name, token }),
      clearAuth: () => set({ name: null, token: null }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage), // ⬅️ for React Native
    }
  )
);
