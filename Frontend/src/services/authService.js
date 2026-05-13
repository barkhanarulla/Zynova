// services/authService.js
// FIX: updateProfile was hitting /auth/profile (doesn't exist) → /profile/update
// FIX: changePassword was using POST → should be PUT /auth/change-password

import api from './api';

const authService = {
  // Register user
  signup: async (userData) => {
    try {
      const response = await api.post('/auth/signup', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get current user
  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data.user; // FIX: return the user object directly
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Change password
  // FIX: was api.post → should be api.put to match backend route PUT /auth/change-password
  changePassword: async (passwordData) => {
    try {
      const response = await api.put('/auth/change-password', passwordData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
  },
};

export default authService;
