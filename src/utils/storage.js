import { STORAGE_KEYS } from "./constants";

export function getStoredToken() {
  try {
    return (
      localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) ||
      sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) ||
      null
    );
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearStoredToken() {
  setStoredToken(null);
}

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
