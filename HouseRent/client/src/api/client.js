import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "";
const TOKEN_KEY = "houserent_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({ baseURL: `${API_URL}/api` });

// Adds the login token to every request.
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turns every failure into an Error with a readable message, and tells the app
// when a stored session is no longer valid.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 && tokenStore.get()) {
      window.dispatchEvent(new Event("session-expired"));
    }
    if (error.response?.status === 413) {
      return Promise.reject(new Error("The photos are too large together. Use fewer or smaller photos"));
    }
    const message = error.response?.data?.message ?? "Cannot reach the server. Please try again";
    return Promise.reject(new Error(message));
  }
);

export const imageUrl = (name) => `${API_URL}/uploads/${name}`;
export default api;
