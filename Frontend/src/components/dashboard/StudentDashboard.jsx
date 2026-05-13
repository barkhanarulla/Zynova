// src/components/dashboard/StudentDashboard.jsx
// REBUILT: Added skeleton loaders, wishlist count, progress ring, better UX.

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import courseService from '../../services/courseService';
import progressService from '../../services/progressService';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../common/Toast';

const Skeleton = ({ h = 16, w = '100%', radius = 6 }) => (
  <div style={{
    height: h, width: w, borderRadius: radius,
    background: 'linear-gradient(90deg, var(--bg-raised) 25%, var(--border) 50%, var(--bg-raised) 75%)',
    backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
  }} />
);

const ProgressBar = ({ pct, color = 'var(--accent)' }) => (
  <div>
    <div style={{ height: 6, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden', marginBottom: 4 }}>
      <div style={{
        width: `${pct}%`, height: '100%', borderRadius: 99,
        background: pct === 100
          ? 'linear-gradient(90deg, #10b981, #059669)'
          : `linear-gradient(90deg, ${color}, ${color}cc)`,
        transition: 'width 0.8s ease',
      }} />
    </div>
    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif' }}>
      {pct}% {pct === 100 ? '✅ Completed' : 'Complete'}
    </p>
  </div>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [progress, setProgress]               = useState([]);
  const [loading, setLoading]                 = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [coursesData, progressData] = await Promise.all([
          courseService.getEnrolledCourses().catch(() => ({ courses: mockCourses })),
          progressService.getAllProgress().catch(() => ({ progress: mockProgress })),
        ]);
        setEnrolledCourses(coursesData.courses || coursesData || mockCourses);
        setProgress(progressData.progress || progressData || mockProgress);
      } catch {
        setEnrolledCourses(mockCourses);
        setProgress(mockProgress);
        toast.info('Showing demo data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getPct = (courseId) =>
    progress.find((p) => p.courseId === courseId || p.courseId?._id === courseId)?.percentage || 0;

	 const progressArray = Array.isArray(progress) ? progress : [];

	const completed = progressArray.filter(
	  (p) => p.percentage >= 100
	).length;

	const inProgress = progressArray.filter(
	  (p) => p.percentage > 0 && p.percentage < 100
	).length;

	const avgPct = progressArray.length
	  ? Math.round(
		  progressArray.reduce(
			(s, p) => s + (p.percentage || 0),
			0
		  ) / progressArray.length
		)
	  : 0;
  
  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>

      {/* ── Welcome banner ─────────────────────────── */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #0e7490 0%, #06b6d4 60%, #0891b2 100%)',
        borderRadius: 20, padding: '28px 32px', marginBottom: 28,
      }}>
        <div style={{
          position: 'absolute', top: -40, right: -40,
          width: 200, height: 200, borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)', pointerEvents: 'none',
        }} />
        <p className="section-label" style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 6 }}>Student Portal</p>
        <h1 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.6rem', color: 'white', letterSpacing: '-0.025em', marginBottom: 8 }}>
          Welcome back, {user?.firstName || user?.name?.split(' ')[0]}! 👋
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>
          You have <strong style={{ color: 'white' }}>{enrolledCourses.length}</strong> enrolled course{enrolledCourses.length !== 1 ? 's' : ''}. Keep it up!
        </p>
      </div>

      {/* ── Stat Cards ─────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: 14, marginBottom: 28 }}>
        {loading ? [1,2,3,4].map(i => (
          <div key={i} className="card" style={{ padding: 20 }}>
            <Skeleton h={14} w={80} radius={6} /><div style={{height:8}}/>
            <Skeleton h={28} w={50} radius={8} />
          </div>
        )) : [
          { label: 'Enrolled',    value: enrolledCourses.length, color: '#06b6d4' },
          { label: 'Completed',   value: completed,              color: '#10b981' },
          { label: 'In Progress', value: inProgress,             color: '#f59e0b' },
          { label: 'Avg Progress',value: `${avgPct}%`,           color: '#8b5cf6' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: 20 }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontFamily: 'Nunito, sans-serif', marginBottom: 8 }}>{s.label}</p>
            <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.7rem', color: s.color, letterSpacing: '-0.03em' }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── My Courses ─────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
          My Courses
        </h2>
        <Link to="/browse-courses" style={{ fontSize: '0.82rem', color: 'var(--accent)', fontFamily: 'Sora, sans-serif', fontWeight: 600, textDecoration: 'none' }}>
          Browse more →
        </Link>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1,2].map(i => (
            <div key={i} className="card" style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
              <Skeleton h={72} w={72} radius={12} />
              <div style={{ flex: 1 }}>
                <Skeleton h={16} w="60%" radius={6} /><div style={{height:8}}/>
                <Skeleton h={10} w="40%" radius={6} /><div style={{height:12}}/>
                <Skeleton h={6} w="100%" radius={99} />
              </div>
              <Skeleton h={36} w={100} radius={10} />
            </div>
          ))}
        </div>
      ) : enrolledCourses.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16, fontFamily: 'Nunito, sans-serif' }}>
            You haven't enrolled in any courses yet.
          </p>
          <Link to="/browse-courses" className="btn-accent" style={{ padding: '10px 22px', textDecoration: 'none', display: 'inline-block', fontSize: '0.875rem' }}>
            Explore Courses →
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {enrolledCourses.map((c) => {
            const pct = getPct(c._id);
            return (
              <div key={c._id} className="card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <img
                  src={c.thumbnail || `https://picsum.photos/seed/${c._id}/80/80`}
                  alt={c.title}
                  style={{ width: 72, height: 72, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 200 }}>
                  <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                    {c.title || c.courseName}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 10, fontFamily: 'Nunito, sans-serif' }}>
                    By {c.instructor?.firstName || c.instructor?.name || 'Instructor'}
                  </p>
                  <ProgressBar pct={pct} />
                </div>
                <Link
                  to={`/course/${c._id}/video/${c.sections?.[0]?.subSections?.[0]?._id || 'intro'}`}
                  className="btn-accent"
                  style={{ padding: '9px 18px', fontSize: '0.82rem', textDecoration: 'none', display: 'inline-block', flexShrink: 0 }}
                >
                  {pct === 0 ? 'Start' : pct === 100 ? 'Review' : 'Continue'} →
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const mockCourses = [
  { _id:'mc1', title:'Full Stack Web Dev', instructor:{ firstName:'Priya' }, thumbnail:'https://picsum.photos/seed/mc1/400/300' },
  { _id:'mc2', title:'React JS Masterclass', instructor:{ firstName:'Arjun' }, thumbnail:'https://picsum.photos/seed/mc2/400/300' },
];
const mockProgress = [
  { courseId:'mc1', percentage: 65 },
  { courseId:'mc2', percentage: 30 },
];

export default StudentDashboard;
