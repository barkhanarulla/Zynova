// Frontend/src/services/progressService.js
// FIX: Added getAllProgress() method — StudentDashboard calls this but it didn't exist.
// Backend route: GET /api/progress/all (added to progressRoutes.js)

import api from './api';

const progressService = {
  // Get all progress for the logged-in student (all courses)
  // FIX: was missing entirely — StudentDashboard.jsx was calling this and getting a crash
  getAllProgress: async () => {
    try {
      const response = await api.get('/progress/all');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get progress for one specific course
  getCourseProgress: async (courseId) => {
    try {
      const response = await api.get(`/progress/${courseId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Mark a lecture (subSection) as complete
  markLectureComplete: async (courseId, subSectionId) => {
    try {
      const response = await api.post('/progress/mark-complete', { courseId, subSectionId });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Mark a lecture as incomplete (undo)
  markLectureIncomplete: async (courseId, subSectionId) => {
    try {
      const response = await api.post('/progress/mark-incomplete', { courseId, subSectionId });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default progressService;
