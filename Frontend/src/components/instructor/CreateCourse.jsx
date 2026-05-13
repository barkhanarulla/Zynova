// components/instructor/CreateCourse.jsx
// FIX: Form field names updated to match backend expectations:
//        title       → courseName
//        description → courseDescription
//        category    → categoryId (must be a MongoDB ObjectId, not a string)
//        level       → removed (not in backend Course model)
//        thumbnail   → must be a file upload, not a URL string
// FIX: Categories are now fetched from the backend API instead of hardcoded
// FIX: Form now submits as FormData to support thumbnail file upload
// FIX: Added whatYouWillLearn, tag, and instructions fields (required/optional in backend)

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import courseService from '../../services/courseService';
import Button from '../common/Button';
import api from '../../services/api';

const CreateCourse = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');

  const [formData, setFormData] = useState({
    courseName: '',           // FIX: was 'title'
    courseDescription: '',    // FIX: was 'description'
    categoryId: '',           // FIX: was 'category' (string) — now holds an ObjectId
    price: 0,
    whatYouWillLearn: '',     // FIX: new field
    tag: '',                  // will be converted to array on submit
    instructions: '',         // will be converted to array on submit
  });

  // FIX: Fetch real categories from backend instead of hardcoding them
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data.categories || []);
      } catch (err) {
        console.error('Could not load categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.categoryId) {
      setError('Please select a category');
      setLoading(false);
      return;
    }

    try {
      // FIX: Use FormData so we can include the thumbnail file
      const data = new FormData();
      data.append('courseName', formData.courseName);
      data.append('courseDescription', formData.courseDescription);
      data.append('categoryId', formData.categoryId);
      data.append('price', formData.price);
      data.append('whatYouWillLearn', formData.whatYouWillLearn);

      // FIX: Convert comma-separated strings into JSON arrays for backend
      const tagArray = formData.tag
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const instructionsArray = formData.instructions
        .split('\n')
        .map((i) => i.trim())
        .filter(Boolean);

      data.append('tag', JSON.stringify(tagArray));
      data.append('instructions', JSON.stringify(instructionsArray));

      if (thumbnailFile) {
        data.append('thumbnail', thumbnailFile);
      }

      const response = await courseService.createCourse(data);
      // Navigate to dashboard (or a course editor page if you build one)
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Course</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Course Name — FIX: was 'title' */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Course Title *
            </label>
            <input
              type="text"
              name="courseName"
              value={formData.courseName}
              onChange={handleChange}
              placeholder="e.g., Advanced React Development"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Course Description — FIX: was 'description' */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Short Description *
            </label>
            <textarea
              name="courseDescription"
              value={formData.courseDescription}
              onChange={handleChange}
              placeholder="Describe your course in a few sentences..."
              rows="4"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* What You Will Learn */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              What Students Will Learn
            </label>
            <textarea
              name="whatYouWillLearn"
              value={formData.whatYouWillLearn}
              onChange={handleChange}
              placeholder="Describe the key outcomes students will achieve..."
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category — FIX: fetched from API, value is ObjectId */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Category *
              </label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Price (₹) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="0"
                min="0"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              name="tag"
              value={formData.tag}
              onChange={handleChange}
              placeholder="e.g., React, JavaScript, Web Development"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Instructions / Requirements */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Requirements / Instructions (one per line)
            </label>
            <textarea
              name="instructions"
              value={formData.instructions}
              onChange={handleChange}
              placeholder={"Basic JavaScript knowledge\nNode.js installed\nA code editor"}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Thumbnail Upload — FIX: was a URL input, now a proper file upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Course Thumbnail
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleThumbnailChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none"
            />
            {thumbnailPreview && (
              <img
                src={thumbnailPreview}
                alt="Thumbnail preview"
                className="mt-3 h-40 object-cover rounded-lg"
              />
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-6 border-t">
            <Button
              type="submit"
              variant="primary"
              loading={loading}
            >
              Create Course
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCourse;
