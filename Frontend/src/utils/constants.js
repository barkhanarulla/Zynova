// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/profile',
    CURRENT_USER: '/auth/me',
  },
  COURSES: {
    LIST: '/courses',
    DETAILS: '/courses/:id',
    ENROLL: '/courses/:id/enroll',
    ENROLLED: '/courses/enrolled',
    CONTENT: '/courses/:id/content',
  },
  PROGRESS: {
    GET: '/progress/:courseId',
    UPDATE: '/progress/:courseId/video/:videoId/progress',
    MARK_WATCHED: '/progress/:courseId/video/:videoId/watched',
  },
};

// User Roles
export const USER_ROLES = {
  STUDENT: 'student',
  INSTRUCTOR: 'instructor',
  ADMIN: 'admin',
};

// Course Levels
export const COURSE_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
};

// Course Categories
export const COURSE_CATEGORIES = [
  'Programming',
  'Design',
  'Business',
  'Marketing',
  'Data Science',
  'AI & Machine Learning',
];

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
};

// Messages
export const MESSAGES = {
  SUCCESS: {
    LOGIN: 'Login successful!',
    SIGNUP: 'Account created successfully!',
    ENROLL: 'Enrolled in course successfully!',
    UPDATE: 'Updated successfully!',
  },
  ERROR: {
    LOGIN_FAILED: 'Login failed. Please check your credentials.',
    SIGNUP_FAILED: 'Signup failed. Please try again.',
    NETWORK_ERROR: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
  },
};