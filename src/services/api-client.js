import axios from "axios";
import { baseURL } from "../utils/constant";

const apiOrigin = baseURL
  ?.replace(/\/api\/v1\/?$/, "")
  .replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: apiOrigin,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("token");
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});
