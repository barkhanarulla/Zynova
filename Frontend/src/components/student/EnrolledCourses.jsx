import React from 'react';
import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';

const EnrolledCourses = ({ courses, progress }) => {
  const getProgress = (courseId) => {
    const p = progress?.find(pr => pr.courseId === courseId);
    return p?.percentage || 0;
  };

  return (
    <div className="space-y-4">
      {courses.map(course => (
        <Link
          key={course._id}
          to={`/course/${course._id}/video/${course.sections?.[0]?.subSections?.[0]?._id}`}
          className="block bg-white rounded-lg shadow-md hover:shadow-lg transition p-4"
        >
          <div className="flex gap-4">
            <img
              src={course.thumbnail || 'https://via.placeholder.com/150'}
              alt={course.title}
              className="w-32 h-24 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 text-lg">{course.title}</h3>
              <p className="text-gray-600 text-sm mt-1">By {course.instructor?.name}</p>
              <div className="mt-3">
                <ProgressBar progress={getProgress(course._id)} />
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default EnrolledCourses;