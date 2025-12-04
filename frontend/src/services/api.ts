import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000",
  timeout: 10000
});

// Interceptor para adicionar token JWT em todas as requisições
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  
  if (token) {
    config.headers = {
      ...(config.headers || {}),
      Authorization: `Bearer ${token}`
    } as any;
  }
  
  return config;
});

// Interceptor para tratar erros de autenticação
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Se receber 401 ou 403, redirecionar para login
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("token");
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export default API;
