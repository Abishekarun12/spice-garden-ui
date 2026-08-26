import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000/api";
const TOKEN_KEY = "spice_garden_token";

export const client = axios.create({
  baseURL: BASE_URL,
  headers: { Accept: "application/json" },
});

// ─── Token storage ────────────────────────────────────────────────────────────
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A 401 means the token is missing/expired/revoked — the only fix is a
// fresh login, so drop the stale token and let the app fall back to the
// login screen instead of silently re-showing "unauthenticated" errors.
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

// Pulls a readable message out of Laravel's error shapes: validation errors
// ({errors: {field: [msg]}}) and plain {message} responses.
export const apiErrorMessage = (error, fallback = "Something went wrong.") => {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (data.errors) {
    return Object.values(data.errors).flat().join(" ");
  }
  return data.message || fallback;
};

export default client;
