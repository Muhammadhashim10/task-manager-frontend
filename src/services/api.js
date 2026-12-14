import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:3000/api",
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const headers = error.config?.headers;
    const authorization =
      headers?.get?.("Authorization") ??
      headers?.Authorization ??
      headers?.authorization;
    const requestToken =
      typeof authorization === "string" &&
      authorization.startsWith("Bearer ")
        ? authorization.slice(7)
        : null;

    if (
      error.response?.status === 401 &&
      requestToken &&
      localStorage.getItem("token") === requestToken
    ) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("taskflow:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export const getApiErrorMessage = (
  error,
  fallback = "The request could not be completed."
) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.request) {
    return "Unable to reach the server. Please try again.";
  }

  return error instanceof Error ? error.message : fallback;
};

export default api;