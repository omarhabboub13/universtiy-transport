import { useMutation } from "@tanstack/react-query";
import { authService } from "../services/auth.services";
import { SignInPayload, SignUpPayload, AuthResponse } from "../types/auth.type";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

export const useSignIn = () => {
  const navigate = useNavigate();

  return useMutation<AuthResponse, Error, SignInPayload>({
    mutationFn: authService.signIn,
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
      toast.success("Signed in successfully");
      navigate("/dashboard"); // or your protected route
    },
    onError: () => {
      toast.error("Invalid phone or password");
    },
  });
};

export const useSignUp = () => {
  const navigate = useNavigate();

  return useMutation<string, Error, SignUpPayload>({
    mutationFn: authService.signUp,
    onSuccess: () => {
      toast.success("Account created successfully");
      navigate("/login");
    },
    onError: () => {
      toast.error("Failed to create account");
    },
  });
};
