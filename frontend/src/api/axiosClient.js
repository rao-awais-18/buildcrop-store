import axios from "axios";
import { siteConfig } from "../config/siteConfig.js";

const axiosClient = axios.create({
  baseURL: siteConfig.apiBaseUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong";

    if (error.response?.status === 401) {
      localStorage.removeItem("accessToken");
    }

    return Promise.reject({
      statusCode: error.response?.status || 500,
      message,
      errors: error.response?.data?.errors || [],
    });
  }
);

export default axiosClient;
