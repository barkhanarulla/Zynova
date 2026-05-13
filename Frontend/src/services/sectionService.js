// services/sectionService.js
// FIX: All endpoints now match actual backend routes.
//
// Backend routes (sectionRoutes.js):
//   POST   /api/sections/create   — body: { sectionName, courseId }
//   PUT    /api/sections/update   — body: { sectionId, sectionName, courseId }
//   DELETE /api/sections/delete   — body: { sectionId, courseId }
//
// SubSection routes (subsectionRoutes.js):
//   POST   /api/subsections/create  — FormData: { title, description, sectionId, courseId, video file }
//   PUT    /api/subsections/update  — FormData: { subSectionId, title, description, courseId }
//   DELETE /api/subsections/delete  — body: { subSectionId, sectionId, courseId }

import api from './api';

const sectionService = {
  // Add section to course
  // FIX: was POST /sections/:courseId → POST /sections/create with courseId in body
  createSection: async (courseId, sectionName) => {
    try {
      const response = await api.post('/sections/create', { courseId, sectionName });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update a section name
  updateSection: async (sectionId, sectionName, courseId) => {
    try {
      const response = await api.put('/sections/update', { sectionId, sectionName, courseId });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete a section
  deleteSection: async (sectionId, courseId) => {
    try {
      const response = await api.delete('/sections/delete', {
        data: { sectionId, courseId }, // axios DELETE needs body in `data`
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Add a video lecture (subsection)
  // NOTE: videoFile is a File object from an <input type="file">
  createSubSection: async (sectionId, courseId, { title, description, videoFile }) => {
    try {
      const formData = new FormData();
      formData.append('sectionId', sectionId);
      formData.append('courseId', courseId);
      formData.append('title', title);
      formData.append('description', description || '');
      formData.append('video', videoFile);
      const response = await api.post('/subsections/create', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update a subsection
  updateSubSection: async (subSectionId, courseId, { title, description, videoFile }) => {
    try {
      const formData = new FormData();
      formData.append('subSectionId', subSectionId);
      formData.append('courseId', courseId);
      if (title) formData.append('title', title);
      if (description) formData.append('description', description);
      if (videoFile) formData.append('video', videoFile);
      const response = await api.put('/subsections/update', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete a subsection
  deleteSubSection: async (subSectionId, sectionId, courseId) => {
    try {
      const response = await api.delete('/subsections/delete', {
        data: { subSectionId, sectionId, courseId },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default sectionService;
