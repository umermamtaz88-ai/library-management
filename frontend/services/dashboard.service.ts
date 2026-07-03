import { apiRequest } from "./api";
import type { DashboardStats } from "@/types";

export const dashboardService = {
  getStats() {
    return apiRequest<DashboardStats>("/dashboard");
  },
};
