export interface SignInPayload {
  phone: string;
  password: string;
}

export interface SignUpPayload {
  name: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    phone: string;
    isActive: boolean;
  };
}

