import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: async (userData) => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
  }
};

// Patient API calls
export const patientAPI = {
  assignPatient: async (patientEmail) => {
    const response = await api.post('/api/assign', { patientEmail });
    return response.data;
  },

  getDoctorPatients: async (doctorId) => {
    const response = await api.get(`/api/patients/${doctorId}`);
    return response.data;
  }
};

// Heart Rate API calls
export const heartRateAPI = {
  getLatestHeartRate: async (userId) => {
    const response = await api.get(`/api/heartrate/latest/${userId}`);
    return response.data;
  },

  getHeartRateHistory: async (userId) => {
    const response = await api.get(`/api/heartrate/history/${userId}`);
    return response.data;
  }
};

// Warnings API calls
export const warningsAPI = {
  getUserWarnings: async (userId) => {
    const response = await api.get(`/api/warnings/${userId}`);
    return response.data;
  }
};

// Google Fit API calls
export const googleFitAPI = {
  connectGoogleFit: () => {
    const token = localStorage.getItem('token');
    window.location.href = `${API_BASE_URL}/auth?token=${token}`; // Redirect to backend for OAuth

  }
};

export default api;