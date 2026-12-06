import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Tự gắn JWT vào mọi request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Lấy thông báo lỗi từ backend
export const errMsg = (err) => err?.response?.data?.message || err.message || 'Có lỗi xảy ra';

export default api;
