export interface User {
  user_id: string;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface AuthPayload {
  user: User;
  access_token: string;
  token_type: string;
}

export interface RegisterInput {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  full_name?: string;
  email?: string;
}
