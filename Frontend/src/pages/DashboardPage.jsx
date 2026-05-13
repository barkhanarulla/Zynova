import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Spinner from '../components/common/Spinner';
import Sidebar from '../components/dashboard/Sidebar';

// Role-based home dashboards
import StudentDashboard    from '../components/dashboard/StudentDashboard';
import InstructorDashboard from '../components/dashboard/InstructorDashboard';
import AdminDashboard      from '../components/dashboard/AdminDashboard';

// Sub-pages (previously placeholders — now real)
import MyCoursesPage    from './dashboard/MyCoursesPage';
import CreateCoursePage from './dashboard/CreateCoursePage';
import MyLearningPage   from './dashboard/MyLearningPage';
import UsersPage        from './dashboard/UsersPage';
import AnalyticsPage    from './dashboard/AnalyticsPage';
import SettingsPage     from './dashboard/SettingsPage';
import SupportPage      from './dashboard/SupportPage';

const NotFoundInDash = () => (
  <div style={{ padding: 48, textAlign: 'center', fontFamily: 'Sora,sans-serif', color: 'var(--text-muted)' }}>
    <p style={{ fontSize: '2rem', marginBottom: 12 }}>🗺️</p>
    <h2 style={{ fontSize: '1.2rem', marginBottom: 8, color: 'var(--text-primary)' }}>Page not found</h2>
    <p style={{ fontSize: '0.875rem' }}>This section doesn't exist yet. Check the sidebar for valid links.</p>
  </div>
);

const DashboardPage = () => {
  const { user, initializing } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (initializing) return <Spinner />;

  const role = (user?.accountType || user?.role || 'student').toLowerCase();

  const DefaultDashboard = () => {
    if (role === 'instructor') return <InstructorDashboard />;
    if (role === 'admin')      return <AdminDashboard />;
    return <StudentDashboard />;
  };

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 64px)', background: 'var(--bg-base)' }}>
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Mobile hamburger */}
      <button className="lg:hidden" onClick={() => setSidebarOpen(true)} style={{
        position: 'fixed', bottom: 20, left: 20, zIndex: 20,
        width: 48, height: 48, borderRadius: '50%',
        background: 'var(--accent)', color: 'white', border: 'none',
        boxShadow: 'var(--shadow-glow)', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div style={{ flex: 1, overflow: 'auto' }}>
        <Routes>
          <Route index element={<DefaultDashboard />} />
          <Route path="my-courses"    element={<MyCoursesPage />} />
          <Route path="create-course" element={<CreateCoursePage />} />
          <Route path="my-learning"   element={<MyLearningPage />} />
          <Route path="users"         element={<UsersPage />} />
          <Route path="analytics"     element={<AnalyticsPage />} />
          <Route path="settings"      element={<SettingsPage />} />
          <Route path="support"       element={<SupportPage />} />
          <Route path="*"             element={<NotFoundInDash />} />
        </Routes>
      </div>
    </div>
  );
};

export default DashboardPage;
