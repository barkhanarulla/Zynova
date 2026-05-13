import React, { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import adminService from '../../services/adminService';
import courseService from '../../services/courseService';
import { useToast } from '../../components/common/Toast';

const Skeleton = ({ h = 16, w = '100%', radius = 8 }) => (
  <div style={{
    height: h, width: w, borderRadius: radius,
    background: 'linear-gradient(90deg,var(--bg-raised) 25%,var(--border) 50%,var(--bg-raised) 75%)',
    backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
  }} />
);

/* ------ Pure CSS bar chart ------------------------------------------------------------------------------------------------------------------------ */
const BarChart = ({ data, color = 'var(--accent)', height = 120 }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height }}>
        {data.map((d, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontFamily: 'Sora,sans-serif', fontWeight: 600 }}>
              {d.value}
            </span>
            <div style={{
              width: '100%', borderRadius: '4px 4px 0 0',
              background: `linear-gradient(180deg,${color},${color}88)`,
              height: `${(d.value / max) * (height - 24)}px`,
              minHeight: d.value ? 4 : 0,
              transition: 'height 0.6s ease',
            }} />
            <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontFamily: 'Sora,sans-serif', whiteSpace: 'nowrap' }}>
              {d.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ------ Horizontal bar ------------------------------------------------------------------------------------------------------------------------------------ */
const HBar = ({ label, value, max, color }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
      <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.82rem', color }}>{value}</span>
    </div>
    <div style={{ height: 7, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden' }}>
      <div style={{
        width: `${Math.round((value / max) * 100)}%`, height: '100%', borderRadius: 99,
        background: color, transition: 'width 0.8s ease',
      }} />
    </div>
  </div>
);

/* ------ Donut chart (SVG) --------------------------------------------------------------------------------------------------------------------------- */
const DonutChart = ({ segments, size = 140 }) => {
  const cx = size / 2, cy = size / 2, r = (size - 20) / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth="16" />
      {segments.map((seg, i) => {
        const dash = (seg.value / total) * circ;
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={seg.color} strokeWidth="16"
            strokeDasharray={`${dash} ${circ}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
            style={{ transition: 'stroke-dasharray 0.6s ease' }} />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
};

/* ------ Mock data --------------------------------------------------------------------------------------------------------------------------------- */
const mockTopCourses = [
  { name: 'Full Stack MERN',     students: 42, color: '#06b6d4' },
  { name: 'React JS Advanced',   students: 28, color: '#8b5cf6' },
  { name: 'Node.js API Design',  students: 15, color: '#10b981' },
  { name: 'UI/UX with Figma',    students: 11, color: '#f59e0b' },
];

const mockInstrCourses = [
  { _id: 'i1', courseName: 'Full Stack MERN',      studentsEnrolled: 42, revenue: 83958, rating: 4.7 },
  { _id: 'i2', courseName: 'React JS Advanced',    studentsEnrolled: 28, revenue: 27972, rating: 4.5 },
  { _id: 'i3', courseName: 'Node.js API Design',   studentsEnrolled: 15, revenue: 14985, rating: 4.3 },
];

/* ------ Admin Analytics --------------------------------------------------------------------------------------------------------------------------------- */
const AdminAnalytics = () => {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then(d => setStats(d.data || d || {}))
      .catch(() => { setStats({}); })
      .finally(() => setLoading(false));
  }, []);

  const enrollData = [
    { label: 'Jul', value: 34 }, { label: 'Aug', value: 58 },
    { label: 'Sep', value: 42 }, { label: 'Oct', value: 76 },
    { label: 'Nov', value: 65 }, { label: 'Dec', value: 91 },
    { label: 'Jan', value: 88 },
  ];
  const revenueData = [
    { label: 'Jul', value: 42000 }, { label: 'Aug', value: 71000 },
    { label: 'Sep', value: 55000 }, { label: 'Oct', value: 98000 },
    { label: 'Nov', value: 84000 }, { label: 'Dec', value: 115000 },
    { label: 'Jan', value: 109000 },
  ];

  const roleSegments = [
    { label: 'Students', value: stats?.students || 0, color: '#06b6d4' },
    { label: 'Instructors', value: stats?.instructors || 0, color: '#8b5cf6' },
    { label: 'Admins', value: stats?.admins || 0, color: '#ef4444' },
  ];
  const roleTotal = roleSegments.reduce((s, r) => s + r.value, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14 }}>
        {loading ? [1, 2, 3, 4].map(i => (
          <div key={i} className="card" style={{ padding: 22 }}><Skeleton h={14} w={90} /><div style={{ height: 8 }} /><Skeleton h={34} w={60} /></div>
        )) : [
          { label: 'Total Users', value: stats?.totalUsers || 0, color: '#06b6d4', prefix: '' },
          { label: 'Total Courses', value: stats?.totalCourses || 0, color: '#8b5cf6', prefix: '' },
          { label: 'Total Revenue', value: stats?.totalRevenue || 0, color: '#10b981', prefix: '-¹', format: true },
          { label: 'Active Today', value: stats?.activeToday || 0, color: '#f59e0b', prefix: '' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: 22 }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontFamily: 'Nunito,sans-serif', marginBottom: 8 }}>{s.label}</p>
            <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.65rem', color: s.color, letterSpacing: '-0.03em' }}>
              {s.prefix}{s.format ? (s.value >= 100000 ? `${(s.value / 100000).toFixed(1)}L` : s.value.toLocaleString('en-IN')) : s.value.toLocaleString('en-IN')}
            </p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 4 }}>Monthly Enrollments</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 20 }}>Last 7 months</p>
          {loading ? <Skeleton h={140} /> : <BarChart data={enrollData} color="var(--accent)" height={140} />}
        </div>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 4 }}>Revenue (-¹)</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 20 }}>Last 7 months</p>
          {loading ? <Skeleton h={140} /> : <BarChart data={revenueData} color="#10b981" height={140} />}
        </div>
      </div>

      {/* User split + top courses */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
        {/* Donut */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 20 }}>User Breakdown</h3>
          {loading ? <Skeleton h={140} radius={99} /> : (
            <>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
                <DonutChart segments={roleSegments} size={130} />
              </div>
              {roleSegments.map(seg => (
                <div key={seg.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: seg.color, flexShrink: 0 }} />
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.82rem', color: 'var(--text-secondary)', flex: 1 }}>{seg.label}</span>
                  <span style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.82rem', color: seg.color }}>{Math.round((seg.value / roleTotal) * 100)}%</span>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Top courses */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 20 }}>Top Courses by Enrollment</h3>
          {loading ? [1, 2, 3, 4].map(i => <div key={i} style={{ marginBottom: 16 }}><Skeleton h={10} w="60%" /><div style={{ height: 6 }} /><Skeleton h={7} radius={99} /></div>) : (
            mockTopCourses.map(c => (
              <HBar key={c.name} label={c.name} value={c.students} max={Math.max(...mockTopCourses.map(x => x.students))} color={c.color} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ------ Instructor Analytics ------------------------------------------------------------------------------------------------------------------ */
const InstructorAnalytics = () => {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    courseService.getInstructorCourses()
      .then(d => setCourses(d.courses || d || mockInstrCourses))
      .catch(() => { setCourses(mockInstrCourses); toast.info('Showing demo data'); })
      .finally(() => setLoading(false));
  }, []);

  const totalStudents = courses.reduce((s, c) => s + (Number(c.studentsEnrolled) || 0), 0);
  const totalRevenue  = courses.reduce((s, c) => s + (Number(c.revenue) || 0), 0);
  const avgRating     = courses.length ? (courses.reduce((s, c) => s + (Number(c.rating) || 0), 0) / courses.length).toFixed(1) : 0;

  const monthlyData = [
    { label: 'Aug', value: 8 }, { label: 'Sep', value: 14 },
    { label: 'Oct', value: 22 }, { label: 'Nov', value: 18 },
    { label: 'Dec', value: 31 }, { label: 'Jan', value: 28 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14 }}>
        {loading ? [1, 2, 3, 4].map(i => (
          <div key={i} className="card" style={{ padding: 22 }}><Skeleton h={14} w={90} /><div style={{ height: 8 }} /><Skeleton h={34} w={60} /></div>
        )) : [
          { label: 'My Courses', value: courses.length, color: '#06b6d4' },
          { label: 'Total Students', value: totalStudents, color: '#8b5cf6' },
          { label: 'Total Revenue', value: `-¹${totalRevenue.toLocaleString('en-IN')}`, color: '#10b981' },
          { label: 'Avg Rating', value: `${avgRating}/5`, color: '#f59e0b' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: 22 }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontFamily: 'Nunito,sans-serif', marginBottom: 8 }}>{s.label}</p>
            <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.65rem', color: s.color, letterSpacing: '-0.03em' }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 4 }}>Student Enrollments</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 20 }}>Last 6 months</p>
          {loading ? <Skeleton h={130} /> : <BarChart data={monthlyData} color="var(--accent)" height={130} />}
        </div>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 16 }}>Course Performance</h3>
          {loading ? [1, 2, 3].map(i => <div key={i} style={{ marginBottom: 16 }}><Skeleton h={10} w="70%" /><div style={{ height: 6 }} /><Skeleton h={7} radius={99} /></div>) : (
            courses.slice(0, 4).map((c, i) => (
              <HBar key={c._id} label={(c.courseName || c.title)?.slice(0, 22) + ((c.courseName || c.title)?.length > 22 ? '--¦' : '')}
                value={Number(c.studentsEnrolled) || 0}
                max={Math.max(...courses.map(x => Number(x.studentsEnrolled) || 0), 1)}
                color={['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b'][i % 4]} />
            ))
          )}
        </div>
      </div>

      {/* Revenue breakdown */}
      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 20 }}>Revenue by Course</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(loading ? mockInstrCourses : courses).map((c, i) => {
            const rev = Number(c.revenue) || 0;
            const maxRev = Math.max(...(loading ? mockInstrCourses : courses).map(x => Number(x.revenue) || 0), 1);
            return (
              <div key={c._id || i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.82rem', color: 'var(--text-secondary)', width: 180, flexShrink: 0 }}>
                  {(c.courseName || c.title)?.slice(0, 22)}{(c.courseName || c.title)?.length > 22 ? '--¦' : ''}
                </p>
                <div style={{ flex: 1, height: 10, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.round((rev / maxRev) * 100)}%`, height: '100%', borderRadius: 99,
                    background: ['#06b6d4', '#8b5cf6', '#10b981'][i % 3],
                    transition: 'width 0.8s ease',
                  }} />
                </div>
                <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.82rem', color: '#10b981', width: 80, textAlign: 'right', flexShrink: 0 }}>
                  -¹{rev.toLocaleString('en-IN')}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ------ Page wrapper ------------------------------------------------------------------------------------------------------------------------------------------ */
const AnalyticsPage = () => {
  const { user } = useAuth();
  const role = (user?.accountType || '').toLowerCase();

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>
      <div style={{ marginBottom: 28 }}>
        <p style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
          {role === 'admin' ? 'Admin' : 'Instructor'} Panel
        </p>
        <h1 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
          Analytics
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: '0.875rem', fontFamily: 'Nunito,sans-serif' }}>
          {role === 'admin' ? 'Platform-wide insights and performance metrics.' : 'Your course performance and student engagement.'}
        </p>
      </div>
      {role === 'admin' ? <AdminAnalytics /> : <InstructorAnalytics />}
    </div>
  );
};

export default AnalyticsPage;
