import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data)
};

// Upload API
export const uploadAPI = {
  uploadDocument: (formData) => {
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  getDocuments: () => api.get('/upload/documents'),
  getDocument: (id) => api.get(`/upload/documents/${id}`),
  deleteDocument: (id) => api.delete(`/upload/documents/${id}`)
};

// Score API
export const scoreAPI = {
  calculateScore: (data) => api.post('/score/calculate', data),
  autoCalculate: () => api.post('/score/auto-calculate'),
  getLatestScore: () => api.get('/score/latest'),
  getScoreHistory: () => api.get('/score/history'),
  getScoreById: (id) => api.get(`/score/${id}`)
};

// Report API
export const reportAPI = {
  generateReport: () => {
    return api.get('/report/generate', {
      responseType: 'blob'
    });
  },
  getReportData: () => api.get('/report/data')
};

export default api;
