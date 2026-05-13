import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import courseService from '../../services/courseService';
import progressService from '../../services/progressService';
import { useToast } from '../../components/common/Toast';
import useAuth from '../../hooks/useAuth';

const Skeleton = ({ h = 16, w = '100%', radius = 8 }) => (
  <div style={{
    height: h, width: w, borderRadius: radius,
    background: 'linear-gradient(90deg,var(--bg-raised) 25%,var(--border) 50%,var(--bg-raised) 75%)',
    backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
  }} />
);

const Ring = ({ pct, size = 80 }) => {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const color = pct === 100 ? '#10b981' : pct > 50 ? 'var(--accent)' : '#f59e0b';
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth="7" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="7"
        strokeDasharray={`${circ * (pct / 100)} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
        style={{ fill: color, fontSize: 14, fontFamily: 'Sora,sans-serif', fontWeight: 800, transform: 'rotate(90deg)', transformOrigin: '50% 50%' }}>
        {pct}%
      </text>
    </svg>
  );
};

const MyLearningPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('recent'); // recent | progress | az

  useEffect(() => {
    const load = async () => {
      try {
        const [cData, pData] = await Promise.all([
          courseService.getEnrolledCourses().catch(() => ({ courses: mock })),
          progressService.getAllProgress().catch(() => ({ progress: mockProg })),
        ]);
        setCourses(cData.courses || cData || mock);
        const p = pData.progress || pData || mockProg;
        setProgress(Array.isArray(p) ? p : []);
      } catch {
        setCourses(mock);
        setProgress(mockProg);
        toast.info('Showing demo data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getPct = (id) =>
    progress.find(p => p.courseId === id || p.courseId?._id === id)?.percentage || 0;

  const sorted = [...courses].sort((a, b) => {
    if (sort === 'progress') return getPct(b._id) - getPct(a._id);
    if (sort === 'az') return (a.courseName || a.title || '').localeCompare(b.courseName || b.title || '');
    return 0; // recent --- keep API order
  });

  // Summary stats
  const total = courses.length;
  const completed = courses.filter(c => getPct(c._id) === 100).length;
  const inProgress = courses.filter(c => { const p = getPct(c._id); return p > 0 && p < 100; }).length;
  const notStarted = courses.filter(c => getPct(c._id) === 0).length;
  const avgPct = total ? Math.round(progress.reduce((s, p) => s + (p.percentage || 0), 0) / total) : 0;

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <p style={{ fontFamily: 'Sora, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
          Student Portal
        </p>
        <h1 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
          My Learning
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: '0.875rem', fontFamily: 'Nunito, sans-serif' }}>
          Track your progress across all enrolled courses.
        </p>
      </div>

      {/* Summary stats */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 14, marginBottom: 28 }}>
          {[1, 2, 3, 4].map(i => <div key={i} className="card" style={{ padding: 20 }}><Skeleton h={40} /></div>)}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 14, marginBottom: 28 }}>
          {[
            { label: 'Total Courses', value: total, color: '#06b6d4' },
            { label: 'Completed', value: completed, color: '#10b981' },
            { label: 'In Progress', value: inProgress, color: '#f59e0b' },
            { label: 'Avg Progress', value: `${avgPct}%`, color: '#8b5cf6' },
          ].map((s, i) => (
            <div key={i} className="card" style={{ padding: 20 }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontFamily: 'Nunito,sans-serif', marginBottom: 8 }}>{s.label}</p>
              <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.7rem', color: s.color, letterSpacing: '-0.03em' }}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Overall progress bar */}
      {!loading && total > 0 && (
        <div className="card" style={{ padding: '18px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 24 }}>
          <Ring pct={avgPct} />
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 6 }}>
              Overall Learning Progress
            </p>
            <div style={{ height: 8, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden', marginBottom: 8 }}>
              <div style={{
                width: `${avgPct}%`, height: '100%', borderRadius: 99,
                background: 'linear-gradient(90deg, var(--accent), #0891b2)',
                transition: 'width 1s ease',
              }} />
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
              {completed} of {total} course{total !== 1 ? 's' : ''} completed Â·{' '}
              {notStarted > 0 && `${notStarted} not started yet`}
            </p>
          </div>
        </div>
      )}

      {/* Sort & list */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
          All Courses {!loading && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({total})</span>}
        </h2>
        <div style={{ display: 'flex', gap: 6 }}>
          {[['recent', 'Recent'], ['progress', 'Progress'], ['az', 'A---Z']].map(([v, l]) => (
            <button key={v} onClick={() => setSort(v)} style={{
              padding: '6px 14px', borderRadius: 99, border: 'none', cursor: 'pointer',
              fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.75rem',
              background: sort === v ? 'var(--accent)' : 'var(--bg-raised)',
              color: sort === v ? 'white' : 'var(--text-muted)',
            }}>{l}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="card" style={{ padding: 20, display: 'flex', gap: 16 }}>
              <Skeleton h={80} w={110} radius={10} />
              <div style={{ flex: 1 }}><Skeleton h={16} w="60%" /><div style={{ height: 8 }} /><Skeleton h={10} w="35%" /><div style={{ height: 14 }} /><Skeleton h={6} w="100%" radius={99} /></div>
            </div>
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="card" style={{ padding: 56, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 18, fontFamily: 'Nunito,sans-serif' }}>
            You haven't enrolled in any courses yet.
          </p>
          <Link to="/browse-courses" className="btn-accent" style={{ padding: '10px 24px', textDecoration: 'none', display: 'inline-block', fontSize: '0.875rem' }}>
            Browse Courses -†’
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sorted.map(c => {
            const pct = getPct(c._id);
            const firstVideo = c.sections?.[0]?.subSections?.[0]?._id || 'intro';
            const statusColor = pct === 100 ? '#10b981' : pct > 0 ? '#f59e0b' : 'var(--text-muted)';
            const statusLabel = pct === 100 ? '-œ… Completed' : pct > 0 ? '-–¶ In Progress' : '-—‹ Not Started';
            return (
              <div key={c._id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <img src={c.thumbnail || `https://picsum.photos/seed/${c._id}/110/80`} alt={c.courseName || c.title}
                  style={{ width: 110, height: 80, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                    <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      {c.courseName || c.title}
                    </h3>
                    <span style={{ fontSize: '0.7rem', fontFamily: 'Sora,sans-serif', fontWeight: 700, color: statusColor }}>{statusLabel}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif', marginBottom: 10 }}>
                    By {c.instructor?.firstName || c.instructor?.name || 'Instructor'}
                  </p>
                  <div style={{ height: 5, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden', marginBottom: 4 }}>
                    <div style={{
                      width: `${pct}%`, height: '100%', borderRadius: 99, transition: 'width 0.8s ease',
                      background: pct === 100 ? 'linear-gradient(90deg,#10b981,#059669)' : 'linear-gradient(90deg,var(--accent),#0891b2)',
                    }} />
                  </div>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>{pct}% complete</p>
                </div>
                <Link to={`/course/${c._id}/video/${firstVideo}`} style={{
                  padding: '9px 18px', borderRadius: 10, textDecoration: 'none', flexShrink: 0,
                  fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.8rem',
                  background: pct === 100 ? 'rgba(16,185,129,0.12)' : 'rgba(6,182,212,0.12)',
                  color: pct === 100 ? '#10b981' : 'var(--accent)',
                  border: `1px solid ${pct === 100 ? 'rgba(16,185,129,0.25)' : 'rgba(6,182,212,0.25)'}`,
                }}>
                  {pct === 0 ? 'Start -†’' : pct === 100 ? 'Review -†’' : 'Continue -†’'}
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const mock = [
  { _id: 'ml1', courseName: 'Full Stack MERN', instructor: { firstName: 'Priya' }, thumbnail: 'https://picsum.photos/seed/ml1/400/300', sections: [] },
  { _id: 'ml2', courseName: 'React JS Masterclass', instructor: { firstName: 'Arjun' }, thumbnail: 'https://picsum.photos/seed/ml2/400/300', sections: [] },
  { _id: 'ml3', courseName: 'Node.js & Express', instructor: { firstName: 'Rahul' }, thumbnail: 'https://picsum.photos/seed/ml3/400/300', sections: [] },
  { _id: 'ml4', courseName: 'MongoDB Essentials', instructor: { firstName: 'Sneha' }, thumbnail: 'https://picsum.photos/seed/ml4/400/300', sections: [] },
];
const mockProg = [
  { courseId: 'ml1', percentage: 100 },
  { courseId: 'ml2', percentage: 60 },
  { courseId: 'ml3', percentage: 20 },
  { courseId: 'ml4', percentage: 0 },
];

export default MyLearningPage;
