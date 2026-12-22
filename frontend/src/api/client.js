import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;

  const selectedBranchId = sessionStorage.getItem("selectedBranchId");
  if (selectedBranchId) {
    config.headers["x-branch-id"] = selectedBranchId;
  }
  return config;
});

const AUTH_PATHS = ["/login", "/staff/login", "/personel-giris", "/agent", "/auth/sso", "/reset-password"];
const LOGIN_API_PATHS = ["/auth/login", "/auth/staff-login", "/agent/login"];

// Response interceptor for 401 and 403 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isLoginApi = LOGIN_API_PATHS.some((p) => requestUrl.includes(p));
    const currentPath = window.location.pathname;
    const isOnAuthPage = AUTH_PATHS.some((p) => currentPath.startsWith(p));

    if (error.response?.status === 401 && !isLoginApi && !isOnAuthPage) {
      let prevRole = null;
      try {
        const rawUser = localStorage.getItem("user");
        prevRole = rawUser ? JSON.parse(rawUser)?.role : null;
      } catch {
        prevRole = null;
      }

      // Clear auth state
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("agent");
      sessionStorage.removeItem("selectedBranchId");

      toast.error("Oturum süreniz doldu, lütfen tekrar giriş yapın");

      if (currentPath.startsWith("/agent")) {
        window.location.href = "/agent";
      } else if (prevRole === "staff" || currentPath.startsWith("/staff")) {
        window.location.href = "/personel-giris";
      } else {
        window.location.href = "/login";
      }
    }

    // Handle require_apply flag (user needs to create business)
    if (error.response?.data?.require_apply || (error.response?.status === 403 && error.response?.data?.require_apply)) {
      if (currentPath !== "/apply") {
        window.location.href = "/apply";
      }
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
