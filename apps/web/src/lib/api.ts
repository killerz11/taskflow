import axios, { 
  AxiosError, 
  AxiosResponse,
  AxiosRequestConfig,
  InternalAxiosRequestConfig 
} from "axios";
import { logger } from "./logger";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// ─── Types ────────────────────────────────────────────────────────────────────
interface RefreshTokenResponse {
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}

interface RetryableAxiosRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
  headers?: any;
}

// ─── Token storage helpers ────────────────────────────────────────────────────
// Using localStorage for simplicity in this demo.
// Production: use httpOnly cookies via a /api/auth proxy route.
export const tokenStore = {
  getAccess: (): string | null =>
    typeof window !== "undefined"
      ? localStorage.getItem("accessToken")
      : null,
  getRefresh: (): string | null =>
    typeof window !== "undefined"
      ? localStorage.getItem("refreshToken")
      : null,
  set: (access: string, refresh: string): void => {
    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", access);
      localStorage.setItem("refreshToken", refresh);
    }
  },
  clear: (): void => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      logger.debug("Token storage cleared");
    }
  },
};

// ─── Request interceptor — attach access token ────────────────────────────────
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = tokenStore.getAccess();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown): Promise<never> => {
    logger.error("Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// ─── Response interceptor — handle 401, refresh, retry ───────────────────────
let isRefreshing = false;
let failedQueue: QueuedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else if (token) {
      resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  async (error: AxiosError): Promise<AxiosResponse> => {
    const originalRequest = error.config as RetryableAxiosRequestConfig | undefined;

    // If no config or not a 401 error or already retried, reject immediately
    if (!originalRequest || error.response?.status !== 401 || originalRequest._retry) {
      logger.error("API error:", {
        status: error.response?.status,
        url: error.config?.url,
        message: error.message,
      });
      return Promise.reject(error);
    }

    // Don't retry the refresh endpoint itself to prevent infinite loops
    if (error.config?.url?.includes("/auth/refresh")) {
      logger.warn("Refresh token expired or invalid, redirecting to login");
      tokenStore.clear();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }

    // If already refreshing, queue this request
    if (isRefreshing) {
      logger.debug("Token refresh in progress, queueing request");
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token: string) => {
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      });
    }

    // Start refresh process
    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = tokenStore.getRefresh();
      
      if (!refreshToken) {
        logger.warn("No refresh token available");
        throw new Error("No refresh token available");
      }

      logger.debug("Attempting to refresh access token");
      const { data } = await api.post<RefreshTokenResponse>(
        "/auth/refresh", 
        { refreshToken }
      );
      
      const { accessToken, refreshToken: newRefresh } = data.data;

      // Store new tokens
      tokenStore.set(accessToken, newRefresh);
      logger.debug("Access token refreshed successfully");

      // Process queued requests
      processQueue(null, accessToken);

      // Retry original request with new token
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      logger.error("Token refresh failed:", refreshError);
      
      // Reject all queued requests
      processQueue(refreshError, null);
      
      // Clear tokens and redirect to login
      tokenStore.clear();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
