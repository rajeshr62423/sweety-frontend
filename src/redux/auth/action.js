import { AuthTypes } from "./actionType";

// Login
export const postLoginRequest = (payload) => ({
  type: AuthTypes.POST_LOGIN_REQUEST,
  payload,
});

export const postLoginResponse = (payload) => ({
  type: AuthTypes.POST_LOGIN_RESPONSE,
  payload,
});

export const postLoginError = (payload) => ({
  type: AuthTypes.POST_LOGIN_ERROR,
  payload,
});

export const postLoginResponseClear = () => ({
  type: AuthTypes.POST_LOGIN_RESPONSE_CLEAR,
});

// Signup
export const postSignupRequest = (payload) => ({
  type: AuthTypes.POST_SIGNUP_REQUEST,
  payload,
});

export const postSignupResponse = (payload) => ({
  type: AuthTypes.POST_SIGNUP_RESPONSE,
  payload,
});

export const postSignupError = (payload) => ({
  type: AuthTypes.POST_SIGNUP_ERROR,
  payload,
});

export const postSignupResponseClear = () => ({
  type: AuthTypes.POST_SIGNUP_RESPONSE_CLEAR,
});

// Logout
export const postLogoutRequest = () => ({
  type: AuthTypes.POST_LOGOUT_REQUEST,
});

export const postLogoutResponse = (payload) => ({
  type: AuthTypes.POST_LOGOUT_RESPONSE,
  payload,
});

export const postLogoutError = (payload) => ({
  type: AuthTypes.POST_LOGOUT_ERROR,
  payload,
});

export const postLogoutResponseClear = () => ({
  type: AuthTypes.POST_LOGOUT_RESPONSE_CLEAR,
});

// Current User (GET /auth/me)
export const getMeRequest = () => ({
  type: AuthTypes.GET_ME_REQUEST,
});

export const getMeResponse = (payload) => ({
  type: AuthTypes.GET_ME_RESPONSE,
  payload,
});

export const getMeError = (payload) => ({
  type: AuthTypes.GET_ME_ERROR,
  payload,
});

export const getMeResponseClear = () => ({
  type: AuthTypes.GET_ME_RESPONSE_CLEAR,
});

export const clearAuthSession = () => ({
  type: AuthTypes.CLEAR_AUTH_SESSION,
});
