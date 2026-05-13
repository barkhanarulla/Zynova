// Frontend/src/services/adminService.js
// FIX: All endpoints corrected to match actual Backend/routes/adminRoutes.js
//
// Mismatches fixed:
//   GET  /admin/stats              → GET  /admin/dashboard
//   PUT  /admin/courses/:id/status → PUT  /admin/course/approve/:id  OR  /admin/course/reject/:id
//   DELETE /admin/users/:id        → DELETE /admin/user/delete/:id
//   PUT  /admin/users/:id/role     → PUT  /admin/user/toggle-status/:id

import api from './api';

const adminService = {
  // Platform statistics
  // FIX: was /admin/stats → /admin/dashboard
  getStats: async () => {
    try {
      const response = await api.get('/admin/dashboard');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // All users
  getAllUsers: async (filters = {}) => {
    try {
      const response = await api.get('/admin/users', { params: filters });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Toggle user active/inactive status
  // FIX: was PUT /admin/users/:id/role (wrong endpoint + wrong action)
  //          → PUT /admin/user/toggle-status/:userId
  toggleUserStatus: async (userId) => {
    try {
      const response = await api.put(`/admin/user/toggle-status/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete user permanently
  // FIX: was DELETE /admin/users/:userId → DELETE /admin/user/delete/:userId
  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/admin/user/delete/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // All courses for admin review
  getAllCourses: async (filters = {}) => {
    try {
      const response = await api.get('/admin/courses', { params: filters });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Approve a course
  // FIX: was PUT /admin/courses/:id/status { status: 'published' }
  //          → PUT /admin/course/approve/:courseId
  approveCourse: async (courseId) => {
    try {
      const response = await api.put(`/admin/course/approve/${courseId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Reject a course
  // FIX: was PUT /admin/courses/:id/status { status: 'rejected' }
  //          → PUT /admin/course/reject/:courseId
  rejectCourse: async (courseId) => {
    try {
      const response = await api.put(`/admin/course/reject/${courseId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default adminService;
