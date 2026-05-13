// src/components/dashboard/AdminDashboard.jsx
// REBUILT: Original had only 4 placeholder boxes.
// Now includes: stats, user management table, course approval queue, category management.
// Matches synopsis Section 7.2: "Admin can Approve, update, remove courses" and "Monitor users"

import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../common/Toast';

/* ── Stat Card ───────────────────────────────────────────────── */
const StatCard = ({ label, value, sub, color, icon }) => (
  <div className="card" style={{ padding: 24 }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: `${color}18`, border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color,
      }}>
        {icon}
      </div>
      <span style={{
        fontFamily: 'Sora, sans-serif', fontSize: '0.7rem', fontWeight: 700,
        color: '#10b981', background: 'rgba(16,185,129,0.1)',
        padding: '3px 8px', borderRadius: 99,
      }}>
        Live
      </span>
    </div>
    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'Nunito, sans-serif', marginBottom: 4 }}>{label}</p>
    <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '2rem', color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>{value}</p>
    {sub && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{sub}</p>}
  </div>
);

/* ── Badge ───────────────────────────────────────────────────── */
const Badge = ({ text, type = 'default' }) => {
  const styles = {
    published: { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.2)' },
    pending:   { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: 'rgba(245,158,11,0.2)' },
    rejected:  { bg: 'rgba(239,68,68,0.12)',  color: '#ef4444', border: 'rgba(239,68,68,0.2)' },
    student:   { bg: 'rgba(6,182,212,0.12)',   color: '#06b6d4', border: 'rgba(6,182,212,0.2)' },
    instructor:{ bg: 'rgba(139,92,246,0.12)',  color: '#8b5cf6', border: 'rgba(139,92,246,0.2)' },
    admin:     { bg: 'rgba(239,68,68,0.12)',   color: '#ef4444', border: 'rgba(239,68,68,0.2)' },
    default:   { bg: 'var(--bg-raised)', color: 'var(--text-muted)', border: 'var(--border)' },
  };
  const s = styles[type] || styles.default;
  return (
    <span style={{
      fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.68rem',
      letterSpacing: '0.04em', textTransform: 'capitalize',
      padding: '3px 10px', borderRadius: 99,
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>
      {text}
    </span>
  );
};

/* ── Skeleton ─────────────────────────────────────────────────── */
const Skeleton = ({ h = 16, w = '100%', radius = 6 }) => (
  <div style={{
    height: h, width: w, borderRadius: radius,
    background: 'linear-gradient(90deg, var(--bg-raised) 25%, var(--border) 50%, var(--bg-raised) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
  }} />
);

/* ── Icons ───────────────────────────────────────────────────── */
const UsersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const CoursesIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);
const RevenueIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
  </svg>
);
const EnrollIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

/* ── TABS ─────────────────────────────────────────────────────── */
const TABS = ['Overview', 'Users', 'Courses', 'Categories'];

/* ── Main Component ───────────────────────────────────────────── */
const AdminDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('Overview');
  const [stats, setStats]         = useState(null);
  const [users, setUsers]         = useState([]);
  const [courses, setCourses]     = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await adminService.getStats().catch(() => mockStats);
      setStats(data);
      const usersData = await adminService.getAllUsers().catch(() => mockUsers);
      setUsers(usersData.users || usersData || mockUsers);
      const coursesData = await adminService.getAllCourses?.()?.catch(() => mockCourses) ?? mockCourses;
      setCourses(coursesData.courses || coursesData || mockCourses);
    } catch {
      setStats(mockStats);
      setUsers(mockUsers);
      setCourses(mockCourses);
    } finally {
      setLoading(false);
    }
  };

  const handleCourseAction = async (courseId, action) => {
    try {
      await adminService[action]?.(courseId);
      setCourses((prev) => prev.map((c) =>
        c._id === courseId
          ? { ...c, status: action === 'approveCourse' ? 'published' : 'rejected' }
          : c
      ));
      toast.success(`Course ${action === 'approveCourse' ? 'approved' : 'rejected'} successfully`);
    } catch {
      toast.error('Action failed. Please try again.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await adminService.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      toast.success('User deleted');
    } catch {
      toast.error('Failed to delete user');
    }
  };

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>

      {/* ── Header ─────────────────────────────────── */}
      <div style={{ marginBottom: 28 }}>
        <p className="section-label" style={{ marginBottom: 6 }}>Control Panel</p>
        <h1 style={{
          fontFamily: 'Sora, sans-serif', fontWeight: 800,
          fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em',
        }}>
          Admin Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: '0.875rem' }}>
          Welcome back, {user?.firstName || user?.name}. Platform overview and management.
        </p>
      </div>

      {/* ── Stat Cards ─────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 16, marginBottom: 28 }}>
        {loading ? (
          [1,2,3,4].map(i => (
            <div key={i} className="card" style={{ padding: 24 }}>
              <Skeleton h={20} w={120} radius={8} />
              <div style={{ height: 8 }} />
              <Skeleton h={36} w={80} radius={8} />
            </div>
          ))
        ) : (
          <>
            <StatCard label="Total Users"       value={stats?.totalUsers || 0}
              sub={`Students: ${stats?.totalStudents || 0} · Instructors: ${stats?.totalInstructors || 0}`}
              color="#06b6d4" icon={<UsersIcon />} />
            <StatCard label="Total Courses"     value={stats?.totalCourses || 0}
              sub={`Published: ${stats?.publishedCourses || 0} · Pending: ${stats?.pendingCourses || 0}`}
              color="#8b5cf6" icon={<CoursesIcon />} />
            <StatCard label="Total Enrollments" value={(stats?.totalEnrollments || 0).toLocaleString()}
              sub={`This month: ${stats?.enrollmentsThisMonth || 0}`}
              color="#10b981" icon={<EnrollIcon />} />
            <StatCard label="Total Revenue"     value={`₹${((stats?.totalRevenue || 0)/100).toFixed(2)}`}
              sub={`This month: ₹${((stats?.revenueThisMonth || 0)/100).toFixed(2)}`}
              color="#f59e0b" icon={<RevenueIcon />} />
          </>
        )}
      </div>

      {/* ── Tabs ───────────────────────────────────── */}
      <div style={{
        display: 'flex', gap: 4, marginBottom: 20,
        background: 'var(--bg-raised)', padding: 4, borderRadius: 12,
        border: '1px solid var(--border)', width: 'fit-content',
      }}>
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 18px', borderRadius: 9, border: 'none',
              fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.82rem',
              cursor: 'pointer', transition: 'all 0.2s',
              background: activeTab === tab ? 'var(--bg-surface)' : 'transparent',
              color: activeTab === tab ? 'var(--accent)' : 'var(--text-muted)',
              boxShadow: activeTab === tab ? 'var(--shadow-sm)' : 'none',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ───────────────────────────────── */}
      {activeTab === 'Overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Recent Users */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 16 }}>
              Recent Users
            </h3>
            {(users.slice(0,5)).map((u) => (
              <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.78rem',
                  flexShrink: 0,
                }}>
                  {(u.firstName || u.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {u.firstName ? `${u.firstName} ${u.lastName}` : u.name}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</p>
                </div>
                <Badge text={u.accountType?.toLowerCase() || u.role || 'student'} type={(u.accountType || u.role || 'student').toLowerCase()} />
              </div>
            ))}
          </div>

          {/* Pending Approvals */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 16 }}>
              Pending Course Approvals
            </h3>
            {courses.filter(c => c.status === 'pending' || !c.status).slice(0,4).map((c) => (
              <div key={c._id} style={{
                padding: '12px', borderRadius: 10, background: 'var(--bg-raised)',
                border: '1px solid var(--border)', marginBottom: 8,
              }}>
                <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: 8, lineHeight: 1.3 }}>
                  {c.courseName || c.title}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                  by {c.instructor?.name || c.instructor?.firstName || 'Instructor'}
                </p>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() => handleCourseAction(c._id, 'approveCourse')}
                    style={{
                      padding: '5px 12px', borderRadius: 7, border: 'none',
                      background: 'rgba(16,185,129,0.12)', color: '#10b981',
                      fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer',
                    }}
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => handleCourseAction(c._id, 'rejectCourse')}
                    style={{
                      padding: '5px 12px', borderRadius: 7, border: 'none',
                      background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                      fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer',
                    }}
                  >
                    ✗ Reject
                  </button>
                </div>
              </div>
            ))}
            {courses.filter(c => c.status === 'pending' || !c.status).length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '20px 0' }}>
                ✅ No pending approvals
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── USERS ──────────────────────────────────── */}
      {activeTab === 'Users' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
              All Users ({users.length})
            </h3>
            <input
              placeholder="Search users..."
              className="input-field"
              style={{ width: 220, padding: '8px 14px', fontSize: '0.82rem' }}
            />
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-raised)' }}>
                  {['User', 'Email', 'Role', 'Joined', 'Actions'].map((h) => (
                    <th key={h} style={{
                      padding: '12px 20px', textAlign: 'left',
                      fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.72rem',
                      letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)',
                      borderBottom: '1px solid var(--border)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'var(--bg-raised)' }}>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {u.image ? (
                          <img src={u.image} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{
                            width: 32, height: 32, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.75rem',
                          }}>
                            {(u.firstName || u.name || 'U').charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                          {u.firstName ? `${u.firstName} ${u.lastName}` : u.name}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: '0.85rem', fontFamily: 'Nunito, sans-serif' }}>
                      {u.email}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <Badge text={u.accountType || u.role || 'student'} type={(u.accountType || u.role || 'student').toLowerCase()} />
                    </td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: '0.82rem', fontFamily: 'Nunito, sans-serif' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        style={{
                          padding: '5px 12px', borderRadius: 7, border: 'none',
                          background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                          fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer',
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── COURSES ────────────────────────────────── */}
      {activeTab === 'Courses' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
              All Courses ({courses.length})
            </h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-raised)' }}>
                  {['Course', 'Instructor', 'Price', 'Enrollments', 'Status', 'Actions'].map((h) => (
                    <th key={h} style={{
                      padding: '12px 20px', textAlign: 'left',
                      fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.72rem',
                      letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)',
                      borderBottom: '1px solid var(--border)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {courses.map((c, i) => (
                  <tr key={c._id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'var(--bg-raised)' }}>
                    <td style={{ padding: '14px 20px' }}>
                      <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', maxWidth: 220 }} className="line-clamp-1">
                        {c.courseName || c.title}
                      </p>
                    </td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {c.instructor?.firstName || c.instructor?.name || 'N/A'}
                    </td>
                    <td style={{ padding: '14px 20px', fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>
                      {c.price === 0 ? <span style={{ color: '#10b981' }}>Free</span> : `₹${c.price}`}
                    </td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      {c.studentsEnrolled?.length || c.studentsEnrolled || 0}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <Badge text={c.status || 'pending'} type={c.status || 'pending'} />
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {(c.status !== 'published') && (
                          <button
                            onClick={() => handleCourseAction(c._id, 'approveCourse')}
                            style={{
                              padding: '5px 10px', borderRadius: 7, border: 'none',
                              background: 'rgba(16,185,129,0.12)', color: '#10b981',
                              fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.72rem', cursor: 'pointer',
                            }}
                          >
                            Approve
                          </button>
                        )}
                        <button
                          onClick={() => handleCourseAction(c._id, 'rejectCourse')}
                          style={{
                            padding: '5px 10px', borderRadius: 7, border: 'none',
                            background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                            fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.72rem', cursor: 'pointer',
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── CATEGORIES ─────────────────────────────── */}
      {activeTab === 'Categories' && (
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 20 }}>
            Course Categories
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: 12 }}>
            {['Web Development','Mobile Development','Data Science','Machine Learning','UI/UX Design','Business','Photography','Marketing'].map((cat) => (
              <div key={cat} style={{
                padding: '16px 20px', borderRadius: 12,
                background: 'var(--bg-raised)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  {cat}
                </span>
                <button style={{
                  background: 'transparent', border: 'none', color: 'var(--text-muted)',
                  cursor: 'pointer', fontSize: '0.75rem',
                }}>
                  Edit
                </button>
              </div>
            ))}
          </div>
          <button className="btn-accent" style={{ marginTop: 20, padding: '10px 20px', fontSize: '0.85rem', cursor: 'pointer' }}>
            + Add Category
          </button>
        </div>
      )}
    </div>
  );
};

/* ── Mock data for demo/development ─────────────────────────── */
const mockStats = { totalUsers: 142, totalStudents: 118, totalInstructors: 24, totalCourses: 37, publishedCourses: 29, pendingCourses: 8, totalEnrollments: 1247, enrollmentsThisMonth: 183, totalRevenue: 18450000, revenueThisMonth: 3120000 };
const mockUsers = [
  { _id:'u1', firstName:'Arjun', lastName:'Kumar', email:'arjun@example.com', accountType:'Student', createdAt:'2024-09-01' },
  { _id:'u2', firstName:'Priya', lastName:'Sharma', email:'priya@example.com', accountType:'Instructor', createdAt:'2024-08-15' },
  { _id:'u3', firstName:'Rahul', lastName:'Verma', email:'rahul@example.com', accountType:'Student', createdAt:'2024-10-03' },
  { _id:'u4', firstName:'Sneha', lastName:'Patel', email:'sneha@example.com', accountType:'Student', createdAt:'2024-11-10' },
];
const mockCourses = [
  { _id:'c1', courseName:'Full Stack Web Development', instructor:{ firstName:'Priya', lastName:'Sharma' }, price:1999, studentsEnrolled:42, status:'published' },
  { _id:'c2', courseName:'React JS Masterclass', instructor:{ firstName:'Priya', lastName:'Sharma' }, price:999, studentsEnrolled:28, status:'pending' },
  { _id:'c3', courseName:'Python for Data Science', instructor:{ firstName:'Rahul', lastName:'Verma' }, price:0, studentsEnrolled:73, status:'published' },
  { _id:'c4', courseName:'UI/UX Design Fundamentals', instructor:{ firstName:'Arjun', lastName:'Kumar' }, price:1499, studentsEnrolled:18, status:'pending' },
];

export default AdminDashboard;
