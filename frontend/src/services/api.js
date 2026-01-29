import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Tools API
export const toolsApi = {
  getAll: async (params = {}) => {
    const response = await api.get('/tools', { params });
    return response.data;
  },
  
  getFeatured: async (limit = 8) => {
    const response = await api.get('/tools/featured', { params: { limit } });
    return response.data;
  },
  
  getLatest: async (limit = 10) => {
    const response = await api.get('/tools/latest', { params: { limit } });
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/tools/${id}`);
    return response.data;
  },
  
  create: async (toolData) => {
    const response = await api.post('/tools', toolData);
    return response.data;
  },
  
  upvote: async (id) => {
    const response = await api.put(`/tools/${id}/upvote`);
    return response.data;
  },
  
  getByCategory: async (category, limit = 10) => {
    const response = await api.get('/tools', { 
      params: { category, limit, sort: 'popular' } 
    });
    return response.data;
  },
};

// Categories API
export const categoriesApi = {
  getAll: async (trending = false) => {
    const response = await api.get('/categories', { params: { trending } });
    return response.data;
  },
};

// Auth API
export const authApi = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },
  
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
  },
  
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Favorites API
export const favoritesApi = {
  getAll: async () => {
    const response = await api.get('/users/favorites');
    return response.data;
  },
  
  toggle: async (toolId) => {
    const response = await api.post(`/users/favorites/${toolId}`);
    return response.data;
  },
};

// Reviews API
export const reviewsApi = {
  getForTool: async (toolId) => {
    const response = await api.get(`/tools/${toolId}/reviews`);
    return response.data;
  },
  
  create: async (toolId, reviewData) => {
    const response = await api.post(`/tools/${toolId}/reviews`, reviewData);
    return response.data;
  },
};

// Newsletter API
export const newsletterApi = {
  subscribe: async (email) => {
    const response = await api.post('/newsletter/subscribe', { email });
    return response.data;
  },
};

// Stats API
export const statsApi = {
  getStats: async () => {
    const response = await api.get('/stats');
    return response.data;
  },
};

export default api;
