import api from "./api";
import type {
  LoginInput,
  RegisterInput,
  CreateTaskInput,
  UpdateTaskInput,
  TaskQuery,
} from "@taskflow/types";

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authService = {
  register: (data: RegisterInput) => api.post("/auth/register", data),
  login: (data: LoginInput) => api.post("/auth/login", data),
  logout: (refreshToken: string) => api.post("/auth/logout", { refreshToken }),
  me: () => api.get("/auth/me"),
  refresh: (refreshToken: string) => api.post("/auth/refresh", { refreshToken }),
};

// ─── Tasks ────────────────────────────────────────────────────────────────────
export const taskService = {
  getAll: (params?: Partial<TaskQuery>) =>
    api.get("/tasks", { params }),
  getById: (id: string) => api.get(`/tasks/${id}`),
  create: (data: CreateTaskInput) => api.post("/tasks", data),
  update: (id: string, data: UpdateTaskInput) => api.put(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminService = {
  getUsers: (page = 1, limit = 10) =>
    api.get("/admin/users", { params: { page, limit } }),
  getUserById: (id: string) => api.get(`/admin/users/${id}`),
  updateRole: (id: string, role: "USER" | "ADMIN") =>
    api.patch(`/admin/users/${id}/role`, { role }),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
};
