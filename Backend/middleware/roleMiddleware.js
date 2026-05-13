// middleware/roleMiddleware.js
// Purpose: Check if user has required role to access a route

// Middleware to check if user is a Student
const isStudent = (req, res, next) => {
  try {
    if (req.user.accountType !== "Student") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Students only.",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Role verification failed.",
    });
  }
};

// Middleware to check if user is an Instructor
const isInstructor = (req, res, next) => {
  try {
    if (req.user.accountType !== "Instructor") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Instructors only.",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Role verification failed.",
    });
  }
};

// Middleware to check if user is an Admin
const isAdmin = (req, res, next) => {
  try {
    if (req.user.accountType !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admins only.",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Role verification failed.",
    });
  }
};

module.exports = { isStudent, isInstructor, isAdmin };