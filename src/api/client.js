import axios from 'axios';

const API_BASE_URL = 'http://localhost:5215';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    // Automatically unwrap the Result<T> wrapper from the backend
    if (response.data && response.data.isSuccess !== undefined) {
      if (response.data.isSuccess) {
        if ('data' in response.data) {
          response.data = response.data.data;
        }
      } else {
        return Promise.reject(new Error(response.data.message || 'Operation failed'));
      }
    }
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken');
      const token = localStorage.getItem('token');
      
      if (refreshToken && token && !error.config._retry) {
        error.config._retry = true;
        try {
          const res = await axios.post(`${API_BASE_URL}/api/Auth/refresh`, {
            accessToken: token,
            refreshToken,
          });
          const data = res.data;
          localStorage.setItem('token', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          error.config.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(error.config);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      } else {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
