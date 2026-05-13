// components/course/CourseDetails.jsx
// FIX: courseService is a default export — was using named import { courseService }
// FIX: useFetch and useAuth are default exports — were using named imports
// FIX: All field names updated to match backend response:
//        course.title           → course.courseName
//        course.description     → course.courseDescription
//        course.enrolledStudents → course.studentsEnrolled
//        course.sections        → course.courseContent
//        course.learnings       → course.whatYouWillLearn (string, not array)
//        course.instructor?.name → `${course.instructor.firstName} ${course.instructor.lastName}`
// FIX: enrollment now uses paymentService.directEnroll (correct backend route)

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';        // FIX: default import
import courseService from '../../services/courseService'; // FIX: default import
import paymentService from '../../services/paymentService';
import useAuth from '../../hooks/useAuth';            // FIX: default import
import CourseContent from './CourseContent';
import ReviewForm from '../review/ReviewForm';
import ReviewList from '../review/ReviewList';
import Spinner from '../common/Spinner';
import Button from '../common/Button';

const CourseDetails = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const { data: courseData, loading, error } = useFetch(
    () => courseService.getCourseById(courseId),
    [courseId]
  );

  // FIX: Backend wraps in { success, course } so extract course
  const course = courseData?.course || courseData;

  useEffect(() => {
    if (course && user) {
      // FIX: field name is studentsEnrolled, and user._id not user.id
      setIsEnrolled(
        course.studentsEnrolled?.some(
          (id) => id.toString() === (user._id || user.id)
        ) || false
      );
    }
  }, [course, user]);

  const handleEnroll = async () => {
    if (!user) {
      alert('Please log in to enroll in this course.');
      return;
    }
    try {
      setEnrolling(true);
      // FIX: use paymentService.directEnroll (for testing/free courses)
      // For paid courses, use paymentService.createOrder + Razorpay checkout
      await paymentService.directEnroll(courseId);
      setIsEnrolled(true);
      alert('Successfully enrolled in the course!');
    } catch (err) {
      alert('Failed to enroll: ' + (err.message || 'Unknown error'));
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <div className="text-center text-red-600 py-8">{error}</div>;
  if (!course) return <div className="text-center py-8">Course not found</div>;

  // FIX: construct instructor full name from firstName + lastName
  const instructorName = course.instructor
    ? `${course.instructor.firstName} ${course.instructor.lastName}`
    : 'Unknown Instructor';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              {/* FIX: course.courseName not course.title */}
              <h1 className="text-4xl font-bold mb-4">{course.courseName}</h1>
              {/* FIX: course.courseDescription not course.description */}
              <p className="text-lg text-indigo-100 mb-4">{course.courseDescription}</p>
              <div className="flex items-center gap-4 mb-6">
                <span className="flex items-center">
                  <span className="text-yellow-400">★★★★★</span>
                  <span className="ml-2">
                    {course.avgRating || 0} ({course.ratingAndReviews?.length || 0} reviews)
                  </span>
                </span>
                {/* FIX: studentsEnrolled not enrolledStudents */}
                <span className="text-indigo-100">
                  {course.totalStudents || course.studentsEnrolled?.length || 0} students
                </span>
              </div>
              {/* FIX: instructor name built from firstName + lastName */}
              <p className="text-indigo-100">
                Instructor: <span className="font-semibold">{instructorName}</span>
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6 text-gray-800">
              {course.thumbnail && (
                <img
                  src={course.thumbnail}
                  alt={course.courseName}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}
              <div className="text-3xl font-bold text-indigo-600 mb-4">
                ₹{course.price}
              </div>
              {!isEnrolled ? (
                <Button
                  onClick={handleEnroll}
                  loading={enrolling}
                  className="w-full"
                >
                  Enroll Now
                </Button>
              ) : (
                <div className="bg-green-100 text-green-800 p-4 rounded-lg text-center font-semibold">
                  ✓ Enrolled
                </div>
              )}
              <div className="mt-6 space-y-3 text-sm">
                {/* FIX: courseContent not sections */}
                <p>📚 {course.courseContent?.length || 0} Sections</p>
                <p>📹 {course.totalLectures || 0} Lectures</p>
                <p>⏱️ {course.totalDuration ? `${Math.round(course.totalDuration / 60)} min` : 'N/A'} total</p>
                <p>📄 Certificate of Completion</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex gap-4 border-b mb-8">
          {['overview', 'content', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 font-semibold transition-colors capitalize ${
                activeTab === tab
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-4">What you'll learn</h2>
              {/* FIX: whatYouWillLearn is a string, not an array */}
              <p className="text-gray-700 mb-8 leading-relaxed">{course.whatYouWillLearn}</p>

              <h2 className="text-2xl font-bold mb-4">Requirements</h2>
              {/* FIX: instructions is the array field for requirements */}
              <ul className="space-y-2 mb-8">
                {(course.instructions || []).map((req, idx) => (
                  <li key={idx} className="text-gray-700 flex items-start gap-3">
                    <span className="text-indigo-600 mt-1">•</span>
                    {req}
                  </li>
                ))}
              </ul>

              <h2 className="text-2xl font-bold mb-4">About this course</h2>
              <p className="text-gray-700 leading-relaxed">{course.courseDescription}</p>
            </div>

            <div className="bg-gray-100 p-6 rounded-lg h-fit">
              <h3 className="font-bold text-lg mb-4">Course Info</h3>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-gray-600">Instructor</p>
                  <p className="font-semibold">{instructorName}</p>
                </div>
                <div>
                  <p className="text-gray-600">Category</p>
                  <p className="font-semibold">{course.category?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600">Last Updated</p>
                  <p className="font-semibold">
                    {course.updatedAt ? new Date(course.updatedAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Tags</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(course.tag || []).map((t, i) => (
                      <span key={i} className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content Tab */}
        {activeTab === 'content' && isEnrolled && (
          <CourseContent course={course} />
        )}

        {activeTab === 'content' && !isEnrolled && (
          <div className="text-center py-12 bg-blue-50 rounded-lg">
            <p className="text-gray-700 mb-4">Enroll in the course to access the content</p>
            <Button onClick={handleEnroll} loading={enrolling}>
              Enroll Now
            </Button>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              {/* FIX: ratingAndReviews not reviews */}
              <ReviewList reviews={course.ratingAndReviews || []} />
            </div>
            {isEnrolled && (
              <div>
                <ReviewForm courseId={courseId} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetails;
