"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authService } from "@/services/auth.service";
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
} from "@/lib/auth-storage";
import type { LoginInput, RegisterInput, User } from "@/types";
import { ApiError } from "@/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginInput) => Promise<void>;
  register: (payload: RegisterInput) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const profile = await authService.getMe();
      setUser(profile);
      setStoredAuth(token, profile);
    } catch {
      clearStoredAuth();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const stored = getStoredUser<User>();
    if (stored) setUser(stored);
    void refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  const login = useCallback(
    async (payload: LoginInput) => {
      const result = await authService.login(payload);
      setStoredAuth(result.access_token, result.user);
      setUser(result.user);
      toast.success("Welcome back!");
      router.push("/");
      router.refresh();
    },
    [router],
  );

  const register = useCallback(
    async (payload: RegisterInput) => {
      const result = await authService.register(payload);
      setStoredAuth(result.access_token, result.user);
      setUser(result.user);
      toast.success("Account created successfully!");
      router.push("/");
      router.refresh();
    },
    [router],
  );

  const logout = useCallback(() => {
    clearStoredAuth();
    setUser(null);
    toast.success("Logged out");
    router.push("/login");
    router.refresh();
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

export function useAuthAction() {
  return {
    handleAuthError(err: unknown, fallback = "Authentication failed") {
      toast.error(err instanceof ApiError ? err.message : fallback);
    },
  };
}
