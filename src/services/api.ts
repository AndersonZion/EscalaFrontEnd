import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "https://sistema-escala-api.onrender.com/api";

console.log("API URL:", import.meta.env.VITE_API_URL);

const MIN_LOADING_TIME = 800;
// 300 = rápido
// 800 = equilibrado
// 1500 = mais lento/visível

let loadingCount = 0;
let loadingSubscribers: ((loading: boolean) => void)[] = [];

const notifySubscribers = (loading: boolean) => {
  loadingSubscribers.forEach((callback) => callback(loading));
};

export const subscribeToLoading = (callback: (loading: boolean) => void) => {
  loadingSubscribers.push(callback);
  return () => {
    loadingSubscribers = loadingSubscribers.filter((cb) => cb !== callback);
  };
};

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para adicionar token e notificar loading
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    loadingCount++;
    notifySubscribers(true);
    return config;
  },
  (error) => {
    loadingCount--;
    notifySubscribers(loadingCount > 0);
    return Promise.reject(error);
  }
);

// Interceptor para tratar respostas
api.interceptors.response.use(
  async (response) => {
    await new Promise((resolve) => setTimeout(resolve, MIN_LOADING_TIME));

    loadingCount--;
    notifySubscribers(loadingCount > 0);
    return response;
  },
  async (error) => {
    await new Promise((resolve) => setTimeout(resolve, MIN_LOADING_TIME));
    loadingCount--;
    notifySubscribers(loadingCount > 0);

    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default api;
