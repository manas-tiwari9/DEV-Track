import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("devtrack_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const APPLICATION_STATUSES = [
  "Wishlist",
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
];

export const WORK_MODES = ["Remote", "Hybrid", "Onsite"];

export const PRIORITIES = ["Low", "Medium", "High"];

export async function registerUser(payload) {
  const { data } = await api.post("/api/auth/register", payload);
  return data;
}

export async function loginUser(payload) {
  const { data } = await api.post("/api/auth/login", payload);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get("/api/auth/me");
  return data;
}

export async function fetchApplications(params = {}) {
  const { data } = await api.get("/api/applications", { params });
  return data;
}

export async function fetchStats() {
  const { data } = await api.get("/api/applications/stats");
  return data;
}

export async function createApplication(payload) {
  const { data } = await api.post("/api/applications", payload);
  return data;
}

export async function updateApplication(id, payload) {
  const { data } = await api.put(`/api/applications/${id}`, payload);
  return data;
}

export async function updateApplicationStatus(id, status) {
  const { data } = await api.patch(`/api/applications/${id}/status`, { status });
  return data;
}

export async function deleteApplication(id) {
  const { data } = await api.delete(`/api/applications/${id}`);
  return data;
}

export async function seedApplications() {
  const { data } = await api.post("/api/applications/seed");
  return data;
}
