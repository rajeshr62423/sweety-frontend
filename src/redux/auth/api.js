import axiosInstance from "../../services/axios";
import { extractApiError } from "../../utils/errorUtils";
import { clearStoredToken, setStoredToken } from "../../utils/storage";
import {
  getMeError,
  getMeRequest,
  getMeResponse,
  postLoginError,
  postLoginRequest,
  postLoginResponse,
  postLogoutError,
  postLogoutRequest,
  postLogoutResponse,
  postSignupError,
  postSignupRequest,
  postSignupResponse,
} from "./action";

function normalizeAuthPayload(data) {
  const root = data?.data && typeof data.data === "object" ? data.data : data;
  const user = root?.user ?? (root?.email ? root : null);
  const token = root?.token ?? root?.accessToken ?? data?.token ?? null;
  return { user, token, raw: data };
}

export const postLoginApi = (payload) => async (dispatch) => {
  dispatch(postLoginRequest(payload));
  try {
    const response = await axiosInstance.post("/auth/login", payload);
    const normalized = normalizeAuthPayload(response.data);
    if (normalized.token) {
      setStoredToken(normalized.token);
    }
    dispatch(postLoginResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(error, "Invalid email or password.");
    dispatch(postLoginError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const postSignupApi = (payload) => async (dispatch) => {
  dispatch(postSignupRequest(payload));
  try {
    const response = await axiosInstance.post("/auth/signup", payload);
    const normalized = normalizeAuthPayload(response.data);
    if (normalized.token) {
      setStoredToken(normalized.token);
    }
    dispatch(postSignupResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(
      error,
      "Unable to create account. Please try again."
    );
    dispatch(postSignupError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const postLogoutApi = () => async (dispatch) => {
  dispatch(postLogoutRequest());
  try {
    const response = await axiosInstance.post("/auth/logout");
    clearStoredToken();
    dispatch(postLogoutResponse(response.data));
    return { ok: true };
  } catch (error) {
    clearStoredToken();
    const parsedError = extractApiError(error, "Signed out.");
    dispatch(postLogoutError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const getMeApi = () => async (dispatch) => {
  dispatch(getMeRequest());
  try {
    const response = await axiosInstance.get("/auth/me");
    const normalized = normalizeAuthPayload(response.data);
    dispatch(getMeResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    clearStoredToken();
    const parsedError = extractApiError(error, "Session expired. Please log in.");
    dispatch(getMeError(parsedError));
    return { ok: false, error: parsedError };
  }
};
