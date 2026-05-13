import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const CourseContent = ({ course, currentVideoId }) => {
  const [expandedSection, setExpandedSection] = useState(0);

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">Course Content</h2>
        <p className="text-gray-600 mt-1">{course.sections?.length || 0} sections</p>
      </div>

      <div className="divide-y">
        {course.sections?.map((section, sectionIndex) => (
          <div key={section._id} className="border-b last:border-b-0">
            {/* Section Header */}
            <button
              onClick={() => setExpandedSection(
                expandedSection === sectionIndex ? -1 : sectionIndex
              )}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <span className="text-lg">
                  {expandedSection === sectionIndex ? '▼' : '▶'}
                </span>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">{section.title}</h3>
                  <p className="text-sm text-gray-600">
                    {section.subSections?.length || 0} videos
                  </p>
                </div>
              </div>
            </button>

            {/* Sub-sections */}
            {expandedSection === sectionIndex && (
              <div className="bg-gray-50 divide-y">
                {section.subSections?.map((subSection) => (
                  <Link
                    key={subSection._id}
                    to={`/course/${course._id}/video/${subSection._id}`}
                    className={`flex items-center space-x-4 px-6 py-3 hover:bg-gray-100 transition ${
                      currentVideoId === subSection._id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                    }`}
                  >
                    <span className="text-gray-400">▶</span>
                    <div>
                      <p className="font-medium text-gray-900">{subSection.title}</p>
                      <p className="text-sm text-gray-600">{subSection.duration || '0:00'}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseContent;