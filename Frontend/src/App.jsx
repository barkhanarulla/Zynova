import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/common/Toast';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Pages
import HomePage          from './pages/HomePage';
import LoginPage         from './pages/LoginPage';
import SignupPage        from './pages/SignupPage';
import DashboardPage     from './pages/DashboardPage';
import CourseDetailsPage from './pages/CourseDetailsPage';
import VideoPlayerPage   from './pages/VideoPlayerPage';
import ProfilePage       from './pages/ProfilePage';
import BrowseCoursesPage from './pages/BrowseCoursesPage';
import NotFoundPage      from './pages/NotFoundPage';

// Layout
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// NOTE: Redux (store/index.js + authSlice) is kept in the codebase for future
// use (courseSlice, uiSlice) but auth state is managed by AuthContext only.
// Do NOT add a second ReduxProvider here — it caused a split-brain where
// Redux auth.user was always null while Context had the real user, leading to
// broken components that mix both.

const App = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <Router>
          <AuthProvider>
            <div
              className="min-h-screen flex flex-col"
              style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}
            >
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* ── Public ───────────────────────────────── */}
                  <Route path="/"                element={<HomePage />} />
                  <Route path="/login"           element={<LoginPage />} />
                  <Route path="/signup"          element={<SignupPage />} />
                  <Route path="/browse-courses"  element={<BrowseCoursesPage />} />
                  <Route path="/course/:courseId" element={<CourseDetailsPage />} />

                  {/* ── Protected ────────────────────────────── */}
                  {/* All sidebar paths must be registered here.
                      DashboardPage renders the correct sub-dashboard
                      (Student / Instructor / Admin) based on accountType.
                      Sub-paths like /dashboard/my-courses also render inside
                      DashboardPage so the sidebar stays visible. */}
                  <Route
                    path="/dashboard/*"
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/course/:courseId/video/:videoId"
                    element={
                      <ProtectedRoute>
                        <VideoPlayerPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* ── 404 ──────────────────────────────────── */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </AuthProvider>
        </Router>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
