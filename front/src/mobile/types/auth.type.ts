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
  id: string;
  name: string;
  phone: string;
  token: string;
}
