
import api from "./api";

const authService = {
  async login(credentials) {
    const response = await api.post("/auth/token/", credentials);

    localStorage.setItem("access_token", response.data.access);
    localStorage.setItem("refresh_token", response.data.refresh);

    return response.data;
  },

  async register(userData) {
    const response = await api.post("/auth/register/", userData);
    return response.data;
  },

  async getProfile() {
    const response = await api.get("/auth/me/");
    return response.data;
  },

  logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  },
};

export default authService;
