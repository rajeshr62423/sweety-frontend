import { AuthTypes } from "./actionType";

const initialState = {
  postLoginLoading: false,
  postLoginData: null,
  postLoginError: null,

  postSignupLoading: false,
  postSignupData: null,
  postSignupError: null,

  postLogoutLoading: false,
  postLogoutData: null,
  postLogoutError: null,

  getMeLoading: false,
  getMeError: null,
  authChecked: false,

  user: null,
  token: null,
  isAuthenticated: false,
};

const authReducer = (state = initialState, action) => {
  switch (action.type) {
    // Login
    case AuthTypes.POST_LOGIN_REQUEST:
      return {
        ...state,
        postLoginLoading: true,
        postLoginData: null,
        postLoginError: null,
      };

    case AuthTypes.POST_LOGIN_RESPONSE:
      return {
        ...state,
        postLoginLoading: false,
        postLoginData: action.payload,
        postLoginError: null,
        user: action.payload?.user ?? null,
        token: action.payload?.token ?? state.token,
        isAuthenticated: true,
        authChecked: true,
      };

    case AuthTypes.POST_LOGIN_ERROR:
      return {
        ...state,
        postLoginLoading: false,
        postLoginData: null,
        postLoginError: action.payload,
      };

    case AuthTypes.POST_LOGIN_RESPONSE_CLEAR:
      return {
        ...state,
        postLoginData: null,
        postLoginError: null,
      };

    // Signup
    case AuthTypes.POST_SIGNUP_REQUEST:
      return {
        ...state,
        postSignupLoading: true,
        postSignupData: null,
        postSignupError: null,
      };

    case AuthTypes.POST_SIGNUP_RESPONSE:
      return {
        ...state,
        postSignupLoading: false,
        postSignupData: action.payload,
        postSignupError: null,
        user: action.payload?.user ?? state.user,
        token: action.payload?.token ?? state.token,
        isAuthenticated: Boolean(action.payload?.user || action.payload?.token),
        authChecked: true,
      };

    case AuthTypes.POST_SIGNUP_ERROR:
      return {
        ...state,
        postSignupLoading: false,
        postSignupData: null,
        postSignupError: action.payload,
      };

    case AuthTypes.POST_SIGNUP_RESPONSE_CLEAR:
      return {
        ...state,
        postSignupData: null,
        postSignupError: null,
      };

    // Logout
    case AuthTypes.POST_LOGOUT_REQUEST:
      return {
        ...state,
        postLogoutLoading: true,
        postLogoutData: null,
        postLogoutError: null,
      };

    case AuthTypes.POST_LOGOUT_RESPONSE:
      return {
        ...state,
        postLogoutLoading: false,
        postLogoutData: action.payload,
        postLogoutError: null,
        user: null,
        token: null,
        isAuthenticated: false,
        authChecked: true,
      };

    case AuthTypes.POST_LOGOUT_ERROR:
      return {
        ...state,
        postLogoutLoading: false,
        postLogoutError: action.payload,
        user: null,
        token: null,
        isAuthenticated: false,
        authChecked: true,
      };

    case AuthTypes.POST_LOGOUT_RESPONSE_CLEAR:
      return {
        ...state,
        postLogoutData: null,
        postLogoutError: null,
      };

    // Get Current User
    case AuthTypes.GET_ME_REQUEST:
      return {
        ...state,
        getMeLoading: true,
        getMeError: null,
      };

    case AuthTypes.GET_ME_RESPONSE:
      return {
        ...state,
        getMeLoading: false,
        getMeError: null,
        user: action.payload?.user ?? null,
        isAuthenticated: Boolean(action.payload?.user),
        authChecked: true,
      };

    case AuthTypes.GET_ME_ERROR:
      return {
        ...state,
        getMeLoading: false,
        getMeError: action.payload,
        user: null,
        token: null,
        isAuthenticated: false,
        authChecked: true,
      };

    case AuthTypes.GET_ME_RESPONSE_CLEAR:
      return {
        ...state,
        getMeError: null,
      };

    case AuthTypes.CLEAR_AUTH_SESSION:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        authChecked: true,
      };

    default:
      return state;
  }
};

export default authReducer;
