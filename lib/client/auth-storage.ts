import { AUTH_STORAGE_KEY } from "@/lib/config";

export function getStoredAuthHeader() {
  return window.localStorage.getItem(AUTH_STORAGE_KEY);
}

export function setStoredAuthHeader(value: string) {
  window.localStorage.setItem(AUTH_STORAGE_KEY, value);
}

export function clearStoredAuthHeader() {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}
