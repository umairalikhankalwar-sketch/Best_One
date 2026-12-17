import axios from 'axios';

const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL || ''}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const onLogin = window.location.pathname === '/login';
    if (err.response?.status === 401 && !onLogin) {
      localStorage.removeItem('sms_token');
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

export const errorMessage = (err) =>
  err.response?.data?.message || (err.request ? 'Cannot reach the server. Check that the backend is running.' : err.message);

export const authApi = {
  login: (d) => api.post('/auth/login', d),
  register: (d) => api.post('/auth/register', d),
  me: () => api.get('/auth/me'),
  updateProfile: (d) => api.put('/auth/profile', d),
};

export const studentApi = {
  list: (params) => api.get('/students', { params }),
  get: (id) => api.get(`/students/${id}`),
  create: (formData) => api.post('/students', formData),
  update: (id, formData) => api.put(`/students/${id}`, formData),
  remove: (id) => api.delete(`/students/${id}`),
  stats: () => api.get('/students/stats'),
  filters: () => api.get('/students/filters'),
  exportCsv: (params) => api.get('/students/export', { params, responseType: 'blob' }),
};

export default api;
