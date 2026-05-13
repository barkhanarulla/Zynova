import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';

const MyCourses = ({ courses, onEdit, onDelete }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map(course => (
        <div key={course._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
          <div className="relative h-40 bg-gray-300">
            <img
              src={course.thumbnail || 'https://via.placeholder.com/400x300'}
              alt={course.title}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
              {course.status}
            </span>
          </div>

          <div className="p-6">
            <h3 className="font-bold text-gray-900 text-lg line-clamp-2">
              {course.title}
            </h3>

            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Students:</span>
                <span className="font-semibold">{course.studentsEnrolled}</span>
              </div>
              <div className="flex justify-between">
                <span>Price:</span>
                <span className="font-semibold">${course.price}</span>
              </div>
              <div className="flex justify-between">
                <span>Rating:</span>
                <span className="font-semibold">{course.rating || 0}/5</span>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => onEdit(course._id)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(course._id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyCourses;