// Frontend/src/services/courseService.js
// FIX: Added getCategories() — BrowseCoursesPage calls this but it was missing.
// Backend route: GET /api/categories (categoryRoutes.js, public route, no auth needed)

import api from './api';

const courseService = {
  // ── Public routes ───────────────────────────────────────────

  // Get all published courses (with optional filters)
  getAllCourses: async (filters = {}) => {
    try {
      const response = await api.get('/courses', { params: filters });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get all categories for filter dropdowns
  // FIX: was missing — BrowseCoursesPage calls courseService.getCategories()
  // Backend: GET /api/categories (public, no auth required)
  getCategories: async () => {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get single course details (public — no auth needed)
  getCourseById: async (courseId) => {
    try {
      const response = await api.get(`/courses/${courseId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ── Student routes ──────────────────────────────────────────

  // Get enrolled courses (calls profileService under the hood, kept here for convenience)
  getEnrolledCourses: async () => {
    try {
      const response = await api.get('/profile/enrolled-courses');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Full course content with video URLs (only for enrolled students)
  // Backend: GET /api/courses/enrolled/:courseId — auth + isStudent required
  getFullCourseDetails: async (courseId) => {
    try {
      const response = await api.get(`/courses/enrolled/${courseId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ── Instructor routes ───────────────────────────────────────

  // Create course (FormData for thumbnail upload)
  createCourse: async (courseData) => {
    try {
      const response = await api.post('/courses/create', courseData, {
        headers: courseData instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update course
  updateCourse: async (courseId, courseData) => {
    try {
      const response = await api.put(`/courses/update/${courseId}`, courseData, {
        headers: courseData instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete course
  deleteCourse: async (courseId) => {
    try {
      const response = await api.delete(`/courses/delete/${courseId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Submit course for admin approval
  publishCourse: async (courseId) => {
    try {
      const response = await api.put(`/courses/publish/${courseId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get this instructor's courses
  getInstructorCourses: async () => {
    try {
      const response = await api.get('/courses/instructor/my-courses');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default courseService;
