import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import courseService from '../../services/courseService';
import { useToast } from '../../components/common/Toast';

const Skeleton = ({ h = 16, w = '100%', radius = 8 }) => (
  <div style={{
    height: h, width: w, borderRadius: radius,
    background: 'linear-gradient(90deg, var(--bg-raised) 25%, var(--border) 50%, var(--bg-raised) 75%)',
    backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
  }} />
);

const ProgressRing = ({ pct, size = 52 }) => {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const color = pct === 100 ? '#10b981' : 'var(--accent)';
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth="5" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="5"
        strokeDasharray={`${circ * (pct / 100)} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.6s ease' }} />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
        style={{ fill: color, fontSize: 11, fontFamily: 'Sora, sans-serif', fontWeight: 700, transform: 'rotate(90deg)', transformOrigin: '50% 50%' }}>
        {pct}%
      </text>
    </svg>
  );
};

/* ------ Student view ------------------------------------------------------------------------------------------------------------------------------------------ */
const StudentMyCourses = () => {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | in-progress | completed

  useEffect(() => {
    const load = async () => {
      try {
        const [cData, pData] = await Promise.all([
          courseService.getEnrolledCourses().catch(() => ({ courses: mockEnrolled })),
          import('../../services/progressService').then(m => m.default.getAllProgress()).catch(() => ({ progress: mockProgress })),
        ]);
        setCourses(cData.courses || cData || mockEnrolled);
        const prog = pData.progress || pData || mockProgress;
        setProgress(Array.isArray(prog) ? prog : []);
      } catch {
        setCourses(mockEnrolled);
        setProgress(mockProgress);
        toast.info('Showing demo data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getPct = (id) =>
    progress.find(p => p.courseId === id || p.courseId?._id === id)?.percentage || 0;

  const filtered = courses.filter(c => {
    const pct = getPct(c._id);
    if (filter === 'in-progress') return pct > 0 && pct < 100;
    if (filter === 'completed') return pct === 100;
    return true;
  });

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ fontFamily: 'Sora, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
            Student Portal
          </p>
          <h1 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
            My Courses
          </h1>
        </div>
        <Link to="/browse-courses" className="btn-accent" style={{ padding: '10px 20px', fontSize: '0.85rem', textDecoration: 'none', display: 'inline-block' }}>
          Browse More -†’
        </Link>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[['all', 'All Courses'], ['in-progress', 'In Progress'], ['completed', 'Completed']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)} style={{
            padding: '8px 18px', borderRadius: 99, border: 'none', cursor: 'pointer',
            fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.8rem',
            background: filter === val ? 'var(--accent)' : 'var(--bg-raised)',
            color: filter === val ? 'white' : 'var(--text-secondary)',
            transition: 'all 0.2s',
          }}>{label}</button>
        ))}
      </div>

      {/* Course list */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="card" style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
              <Skeleton h={88} w={120} radius={12} />
              <div style={{ flex: 1 }}>
                <Skeleton h={16} w="55%" /><div style={{ height: 8 }} />
                <Skeleton h={11} w="35%" /><div style={{ height: 14 }} />
                <Skeleton h={6} w="80%" radius={99} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: 56, textAlign: 'center' }}>
          <p style={{ fontFamily: 'Sora, sans-serif', color: 'var(--text-muted)', marginBottom: 18, fontSize: '0.95rem' }}>
            {filter === 'all' ? "You haven't enrolled in any courses yet." : `No ${filter.replace('-', ' ')} courses.`}
          </p>
          <Link to="/browse-courses" className="btn-accent" style={{ padding: '10px 24px', textDecoration: 'none', display: 'inline-block', fontSize: '0.875rem' }}>
            Explore Courses -†’
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map(c => {
            const pct = getPct(c._id);
            const firstVideo = c.sections?.[0]?.subSections?.[0]?._id || 'intro';
            return (
              <div key={c._id} className="card" style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                <img src={c.thumbnail || `https://picsum.photos/seed/${c._id}/120/88`} alt={c.courseName || c.title}
                  style={{ width: 120, height: 88, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 180 }}>
                  <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                    {c.courseName || c.title}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif', marginBottom: 12 }}>
                    By {c.instructor?.firstName || c.instructor?.name || 'Instructor'}
                    {c.category?.name && ` Â· ${c.category.name}`}
                  </p>
                  {/* Progress bar */}
                  <div style={{ height: 6, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden', marginBottom: 5 }}>
                    <div style={{
                      width: `${pct}%`, height: '100%', borderRadius: 99,
                      background: pct === 100 ? 'linear-gradient(90deg,#10b981,#059669)' : 'linear-gradient(90deg,var(--accent),#0891b2)',
                      transition: 'width 0.8s ease',
                    }} />
                  </div>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif' }}>
                    {pct}% {pct === 100 ? '-œ… Completed' : 'complete'}
                  </p>
                </div>
                <ProgressRing pct={pct} />
                <Link to={`/course/${c._id}/video/${firstVideo}`} className="btn-accent"
                  style={{ padding: '10px 20px', fontSize: '0.82rem', textDecoration: 'none', display: 'inline-block', flexShrink: 0 }}>
                  {pct === 0 ? 'Start' : pct === 100 ? 'Review' : 'Continue'} -†’
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ------ Instructor view --------------------------------------------------------------------------------------------------------------------------------- */
const InstructorMyCourses = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    try {
      const data = await courseService.getInstructorCourses();
      setCourses(data.courses || data || mockInstructor);
    } catch {
      setCourses(mockInstructor);
      toast.info('Showing demo data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await courseService.deleteCourse(id);
      setCourses(prev => prev.filter(c => c._id !== id));
      toast.success('Course deleted');
    } catch {
      toast.error('Delete failed. Try again.');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ fontFamily: 'Sora, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
            Instructor Panel
          </p>
          <h1 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
            My Courses
          </h1>
        </div>
        <Link to="/dashboard/create-course" className="btn-accent"
          style={{ padding: '11px 22px', fontSize: '0.875rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          New Course
        </Link>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 16 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="card" style={{ overflow: 'hidden' }}>
              <Skeleton h={160} radius={0} />
              <div style={{ padding: 18 }}>
                <Skeleton h={16} w="70%" /><div style={{ height: 10 }} />
                <Skeleton h={11} w="45%" />
              </div>
            </div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="card" style={{ padding: 56, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 18, fontFamily: 'Nunito, sans-serif' }}>
            You haven't created any courses yet.
          </p>
          <Link to="/dashboard/create-course" className="btn-accent"
            style={{ padding: '10px 24px', textDecoration: 'none', display: 'inline-block', fontSize: '0.875rem' }}>
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 16 }}>
          {courses.map(c => (
            <div key={c._id} className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative' }}>
                <img src={c.thumbnail || `https://picsum.photos/seed/${c._id}/400/200`} alt={c.courseName || c.title}
                  style={{ width: '100%', height: 160, objectFit: 'cover' }} />
                <span style={{
                  position: 'absolute', top: 10, right: 10,
                  fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.68rem',
                  padding: '3px 10px', borderRadius: 99,
                  background: c.status === 'published' ? 'rgba(16,185,129,0.9)' : 'rgba(245,158,11,0.9)',
                  color: 'white',
                }}>
                  {c.status || 'Draft'}
                </span>
              </div>
              <div style={{ padding: '16px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                  {c.courseName || c.title}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  {[
                    { label: 'Students', value: Number(c.studentsEnrolled) || 0, color: '#06b6d4' },
                    { label: 'Revenue', value: `-‚¹${Number(c.revenue) || 0}`, color: '#10b981' },
                    { label: 'Rating', value: (c.rating || 0).toFixed(1), color: '#f59e0b' },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign: 'center', padding: '8px 4px', background: 'var(--bg-raised)', borderRadius: 8 }}>
                      <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1rem', color: s.color }}>{s.value}</p>
                      <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif' }}>{s.label}</p>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                  <Link to={`/course/${c._id}`} style={{
                    flex: 1, textAlign: 'center', padding: '8px', borderRadius: 9, textDecoration: 'none',
                    background: 'var(--bg-raised)', border: '1px solid var(--border)',
                    fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.78rem', color: 'var(--text-secondary)',
                  }}>View</Link>
                  <button onClick={() => handleDelete(c._id)} disabled={deleting === c._id} style={{
                    flex: 1, padding: '8px', borderRadius: 9, border: '1px solid rgba(239,68,68,0.2)',
                    background: 'rgba(239,68,68,0.08)', cursor: 'pointer',
                    fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.78rem', color: '#f87171',
                    opacity: deleting === c._id ? 0.5 : 1,
                  }}>
                    {deleting === c._id ? '--¦' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ------ Router component ------------------------------------------------------------------------------------------------------------------------------ */
const MyCoursesPage = () => {
  const { user } = useAuth();
  const role = (user?.accountType || '').toLowerCase();
  return role === 'instructor' ? <InstructorMyCourses /> : <StudentMyCourses />;
};

/* ------ Mock data --------------------------------------------------------------------------------------------------------------------------------------------------- */
const mockEnrolled = [
  { _id: 'mc1', courseName: 'Full Stack Web Dev', instructor: { firstName: 'Priya' }, thumbnail: 'https://picsum.photos/seed/mc1/400/300', sections: [] },
  { _id: 'mc2', courseName: 'React JS Masterclass', instructor: { firstName: 'Arjun' }, thumbnail: 'https://picsum.photos/seed/mc2/400/300', sections: [] },
  { _id: 'mc3', courseName: 'Node.js & Express', instructor: { firstName: 'Rahul' }, thumbnail: 'https://picsum.photos/seed/mc3/400/300', sections: [] },
];
const mockProgress = [
  { courseId: 'mc1', percentage: 72 },
  { courseId: 'mc2', percentage: 100 },
  { courseId: 'mc3', percentage: 15 },
];
const mockInstructor = [
  { _id: 'i1', courseName: 'Full Stack MERN', studentsEnrolled: 42, revenue: 83958, rating: 4.7, status: 'published', thumbnail: 'https://picsum.photos/seed/i1/400/200' },
  { _id: 'i2', courseName: 'React JS Advanced', studentsEnrolled: 28, revenue: 27972, rating: 4.5, status: 'published', thumbnail: 'https://picsum.photos/seed/i2/400/200' },
  { _id: 'i3', courseName: 'Node.js API Design', studentsEnrolled: 0, revenue: 0, rating: 0, status: 'draft', thumbnail: 'https://picsum.photos/seed/i3/400/200' },
];

export default MyCoursesPage;
