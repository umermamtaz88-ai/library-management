import { apiRequest } from "./api";
import type { AuthPayload, LoginInput, RegisterInput, UpdateProfileInput, User } from "@/types";

export const authService = {
  register(payload: RegisterInput) {
    return apiRequest<AuthPayload>("/auth/register", {
      method: "POST",
      body: payload,
    });
  },

  login(payload: LoginInput) {
    return apiRequest<AuthPayload>("/auth/login", {
      method: "POST",
      body: payload,
    });
  },

  getMe() {
    return apiRequest<User>("/auth/me");
  },

  updateProfile(payload: UpdateProfileInput) {
    return apiRequest<User>("/auth/me", {
      method: "PUT",
      body: payload,
    });
  },
};
