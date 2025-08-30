// src/hooks/useAuth.ts
import { useAuthStore } from "@/app/utils/zustand";
import { useMutation } from "@tanstack/react-query";
import { AuthResponse, SignInPayload, SignUpPayload } from "../types/auth.type";
import { authService } from "../services/auth.services";



// Sign in hook
export const useSignin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation<AuthResponse, Error, SignInPayload>({
    mutationFn: authService.signin,
    onSuccess: (data) => {
      setAuth(data.name,data.token); // Store token and user info
    },
  });
};

// Sign up hook
export const useSignup = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation<AuthResponse, Error, SignUpPayload>({
    mutationFn: authService.signup,
    onSuccess: (data) => {
   
     
    },
    onError: (error) => {
      console.error("Signup error:", error);
    },
  });
};