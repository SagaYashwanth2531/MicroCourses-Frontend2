import axios from 'axios';

const fallbackBaseURL = 'http://localhost:5000/api';
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || fallbackBaseURL
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.method === 'post') {
      config.headers = config.headers || {};
      if (!config.headers['Idempotency-Key']) {
        config.headers['Idempotency-Key'] = `${config.url}-${Date.now()}-${Math.random()}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;