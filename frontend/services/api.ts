import type { ApiResponse } from "@/types";
import { ApiError } from "@/types";
import { API_BASE } from "@/constants";
import { getStoredToken } from "@/lib/auth-storage";

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  params?: QueryParams;
};

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>,
): string {
  const url = new URL(
    path.startsWith("http") ? path : `${API_BASE}${path}`,
    typeof window === "undefined" ? "http://localhost" : window.location.origin,
  );

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

function authHeaders(extra?: HeadersInit): HeadersInit {
  const token = getStoredToken();
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, params, headers, ...rest } = options;
  const url = buildUrl(path, params);

  const response = await fetch(url, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(headers),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  let payload: ApiResponse<T> | null = null;

  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    if (!response.ok) {
      throw new ApiError("Request failed", response.status);
    }
    return null as T;
  }

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? "Request failed",
      response.status,
    );
  }

  return payload.data as T;
}

export async function apiUploadFile<T>(path: string, file: File): Promise<T> {
  const formData = new FormData();
  formData.append("file", file);
  const url = buildUrl(path);

  const response = await fetch(url, {
    method: "POST",
    headers: authHeaders(),
    body: formData,
    cache: "no-store",
  });

  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !payload?.success) {
    throw new ApiError(payload?.message ?? "Upload failed", response.status);
  }

  return payload.data as T;
}

export async function apiHealthCheck(): Promise<{ status: string }> {
  const response = await fetch(buildUrl("/health"));
  return response.json() as Promise<{ status: string }>;
}
