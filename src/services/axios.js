import axios from "axios";
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "../utils/storage";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

// Always send HttpOnly refresh cookies for Remember Me & silent token rotation
const WITH_CREDENTIALS =
  String(import.meta.env.VITE_WITH_CREDENTIALS ?? "true").toLowerCase() !==
  "false";

let unauthorizedHandler = null;
let refreshPromise = null;

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: WITH_CREDENTIALS,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

function extractRefreshedToken(data) {
  const root = data?.data && typeof data.data === "object" ? data.data : data;
  return root?.token ?? root?.accessToken ?? null;
}

/**
 * Single-flight refresh helper shared by concurrent 401 retries and app bootstrap.
 */
export function performTokenRefresh() {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${BASE_URL}/auth/refresh`,
        {},
        {
          withCredentials: WITH_CREDENTIALS,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          timeout: 30000,
        }
      )
      .then((response) => {
        const nextToken = extractRefreshedToken(response.data);
        if (nextToken) {
          setStoredToken(nextToken);
        }
        return response.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const originalRequest = error?.config;
    const requestUrl = originalRequest?.url || "";

    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/signup") ||
      requestUrl.includes("/auth/refresh") ||
      requestUrl.includes("/auth/logout");

    // Attempt silent refresh once on 401 for protected API calls
    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;
      try {
        const refreshedPayload = await performTokenRefresh();
        const nextToken = extractRefreshedToken(refreshedPayload);
        if (nextToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${nextToken}`;
          return axiosInstance(originalRequest);
        }
      } catch {
        // Refresh failed (expired/revoked/missing cookie) — force clean sign-out
      }

      clearStoredToken();
      if (typeof unauthorizedHandler === "function") {
        unauthorizedHandler();
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
