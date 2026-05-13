// services/profileService.js
// FIX: All endpoints now match actual backend routes.
//
// Changes:
//   getUserProfile:      GET  /profile/:userId        → GET  /profile/
//   updateUserProfile:   PUT  /profile/:userId        → PUT  /profile/update
//   uploadProfilePicture:POST /profile/:userId/picture → PUT  /profile/update-picture
//   getEnrolledCourses:  NEW  → GET  /profile/enrolled-courses
//   getInstructorDashboard: NEW → GET /profile/instructor-dashboard
//   getUserStats:        Removed (route doesn't exist)

import api from './api';

const profileService = {
  // Get own profile (authenticated user)
  // FIX: was /profile/:userId → /profile/ (no userId needed, backend reads from JWT)
  getProfile: async () => {
    try {
      const response = await api.get('/profile/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update profile
  // FIX: was PUT /profile/:userId → PUT /profile/update
  updateProfile: async (userData) => {
    try {
      const response = await api.put('/profile/update', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Upload/change profile picture
  // FIX: was POST /profile/:userId/picture → PUT /profile/update-picture
  // FIX: field name changed from 'profilePicture' to 'image' (matches backend req.files.image)
  updateProfilePicture: async (file) => {
    try {
      const formData = new FormData();
      formData.append('image', file); // FIX: backend expects req.files.image
      const response = await api.put('/profile/update-picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get enrolled courses with progress (Students)
  // FIX: was /profile/:userId/stats (doesn't exist) → /profile/enrolled-courses
  getEnrolledCourses: async () => {
    try {
      const response = await api.get('/profile/enrolled-courses');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get instructor dashboard stats
  getInstructorDashboard: async () => {
    try {
      const response = await api.get('/profile/instructor-dashboard');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default profileService;
