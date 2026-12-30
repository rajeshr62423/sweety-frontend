import { STORAGE_KEYS } from "./constants";

const LOGOUT_BROADCAST_KEY = "sweety_logout_broadcast";

// Short-lived access token lives strictly in memory (never localStorage/sessionStorage).
// Long-lived/session authentication persists via HttpOnly SameSite refresh cookies.
let inMemoryAccessToken = null;

export function clearLegacyStoredTokens() {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getStoredToken() {
  return inMemoryAccessToken;
}

export function setStoredToken(token) {
  inMemoryAccessToken = token || null;
  // Actively remove any legacy token written by older versions
  clearLegacyStoredTokens();
}

export function clearStoredToken() {
  inMemoryAccessToken = null;
  clearLegacyStoredTokens();
}

/**
 * Optional UI preference: pre-fills the user's email address on /login.
 * Passwords and auth tokens are NEVER stored here.
 */
export function getRememberedEmail() {
  try {
    return localStorage.getItem(STORAGE_KEYS.REMEMBER_EMAIL) || "";
  } catch {
    return "";
  }
}

export function setRememberedEmail(email) {
  try {
    if (email) {
      localStorage.setItem(STORAGE_KEYS.REMEMBER_EMAIL, email);
    } else {
      localStorage.removeItem(STORAGE_KEYS.REMEMBER_EMAIL);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Broadcasts logout event across open tabs using a non-sensitive timestamp.
 */
export function broadcastLogout() {
  try {
    localStorage.setItem(LOGOUT_BROADCAST_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}

export function subscribeLogoutBroadcast(callback) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event) => {
    if (event.key === LOGOUT_BROADCAST_KEY && event.newValue) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => window.removeEventListener("storage", handleStorage);
}
