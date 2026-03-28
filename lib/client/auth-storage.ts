import { AUTH_STORAGE_KEY } from "@/lib/config";

export function getStoredAuthHeader() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(AUTH_STORAGE_KEY);
}

export function setStoredAuthHeader(value: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, value);
}

export function clearStoredAuthHeader() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}
