import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import courseService from '../services/courseService';
import useAuth from '../hooks/useAuth';
import Spinner from '../components/common/Spinner';
import api from '../services/api';

/* ── Helpers ─────────────────────────────────────────────────── */
const StarRating = ({ rating = 0, size = 14 }) => (
  <span style={{ display: 'inline-flex', gap: 2 }}>
    {[1, 2, 3, 4, 5].map(i => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24"
        fill={i <= Math.round(rating) ? '#f59e0b' : 'none'}
        stroke="#f59e0b" strokeWidth="1.5">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ))}
  </span>
);

const CheckItem = ({ text }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" style={{ flexShrink: 0, marginTop: 1 }}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
    <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{text}</span>
  </div>
);

/* ── Razorpay payment flow ───────────────────────────────────── */
const loadRazorpay = () =>
  new Promise(resolve => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true); s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

/* ── CourseDetailsPage ───────────────────────────────────────── */
const CourseDetailsPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [course, setCourse]       = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled]   = useState(false);
  const [expandedSec, setExpSec]  = useState(0);
  const [payError, setPayError]   = useState('');

  useEffect(() => {
    courseService.getCourseById(courseId)
      .then(d => {
        const c = d.course || d;
        setCourse(c);
        // Check if already enrolled
        if (user && c.studentsEnrolled?.includes(user._id)) setEnrolled(true);
      })
      .catch(() => setError('Course not found or unavailable.'))
      .finally(() => setLoading(false));
  }, [courseId, user]);

  /* ── Free enrollment ── */
  const handleFreeEnroll = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setEnrolling(true);
    try {
      await api.post('/payment/enroll-free', { courseId });
      setEnrolled(true);
    } catch (err) {
      setPayError(err.response?.data?.message || 'Enrollment failed. Try again.');
    } finally { setEnrolling(false); }
  };

  /* ── Razorpay paid enrollment ── */
  const handlePaidEnroll = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setEnrolling(true); setPayError('');
    try {
      const ok = await loadRazorpay();
      if (!ok) { setPayError('Failed to load payment gateway. Check your internet.'); return; }

      const orderRes = await api.post('/payment/create-order', { courseId });
      const { order, courseName, thumbnail } = orderRes.data;

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Zynova',
        description: courseName,
        image: thumbnail,
        order_id: order.id,
        prefill: { name: `${user.firstName} ${user.lastName}`, email: user.email, contact: user.contactNumber || '' },
        theme: { color: '#06b6d4' },
        handler: async (response) => {
          try {
            await api.post('/payment/verify-payment', { ...response, courseId });
            setEnrolled(true);
          } catch { setPayError('Payment verification failed. Contact support if amount was deducted.'); }
        },
        modal: { ondismiss: () => setEnrolling(false) },
      };

      new window.Razorpay(options).open();
    } catch (err) {
      setPayError(err.response?.data?.message || 'Payment failed. Try again.');
      setEnrolling(false);
    }
  };

  const handleEnroll = () => course?.price === 0 ? handleFreeEnroll() : handlePaidEnroll();

  const goToCourse = () => {
    const sections = course?.courseContent || course?.sections || [];
    const firstVid = sections[0]?.subSection?.[0]?._id || sections[0]?.subSections?.[0]?._id;
    navigate(firstVid ? `/course/${courseId}/video/${firstVid}` : '/dashboard/my-courses');
  };

  if (loading) return <Spinner />;

  if (error) return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 400 }}>
        <p style={{ fontSize: '2.5rem', marginBottom: 12 }}>😕</p>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif', marginBottom: 20 }}>{error}</p>
        <Link to="/browse-courses" className="btn-accent" style={{ padding: '10px 24px', textDecoration: 'none', display: 'inline-block' }}>Browse Courses</Link>
      </div>
    </div>
  );

  const sections       = course?.courseContent || course?.sections || [];
  const totalLectures  = sections.reduce((s, sec) => s + (sec.subSection || sec.subSections || []).length, 0);
  const totalMins      = sections.reduce((s, sec) => s + (sec.subSection || sec.subSections || []).reduce((ss, v) => ss + (Number(v.timeDuration) || 0), 0), 0);
  const whatYouLearn   = typeof course?.whatYouWillLearn === 'string'
    ? course.whatYouWillLearn.split('.').map(s => s.trim()).filter(Boolean)
    : course?.whatYouWillLearn || [];
  const requirements   = Array.isArray(course?.instructions) ? course.instructions : [];
  const tags           = Array.isArray(course?.tag) ? course.tag : (typeof course?.tag === 'string' ? JSON.parse(course.tag || '[]') : []);
  const isFree         = !course?.price || course.price === 0;

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh' }}>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, var(--bg-surface) 0%, rgba(6,182,212,0.04) 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '48px 0 40px',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'grid', gridTemplateColumns: '1fr 380px', gap: 48, alignItems: 'start' }}>
          <div>
            {/* Breadcrumb */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
              <Link to="/browse-courses" style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.75rem', color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Courses</Link>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>›</span>
              {course?.category?.name && <><span style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{course.category.name}</span><span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>›</span></>}
              <span style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{course?.courseName || course?.title}</span>
            </div>

            <h1 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: 'clamp(1.5rem,3.5vw,2.25rem)', color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1.2, marginBottom: 16 }}>
              {course?.courseName || course?.title}
            </h1>

            <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 20, maxWidth: 620 }}>
              {course?.courseDescription || course?.description}
            </p>

            {/* Meta row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
              {course?.ratingAndReviews?.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StarRating rating={course.averageRating || 4.5} />
                  <span style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.82rem', color: '#f59e0b' }}>
                    {(course.averageRating || 4.5).toFixed(1)}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
                    ({course.ratingAndReviews.length} reviews)
                  </span>
                </div>
              )}
              {course?.studentsEnrolled?.length > 0 && (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
                  👥 {course.studentsEnrolled.length.toLocaleString('en-IN')} students
                </span>
              )}
              {totalLectures > 0 && (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
                  🎬 {totalLectures} lectures · {Math.round(totalMins / 60)}h {Math.round(totalMins % 60)}m
                </span>
              )}
            </div>

            {/* Instructor */}
            {course?.instructor && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {course.instructor.image
                  ? <img src={course.instructor.image} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                  : <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#0e7490,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.85rem' }}>
                      {(course.instructor.firstName || 'I').charAt(0)}
                    </div>
                }
                <div>
                  <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                    {course.instructor.firstName} {course.instructor.lastName}
                  </p>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>Instructor</p>
                </div>
              </div>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 18 }}>
                {tags.map(tag => (
                  <span key={tag} style={{ padding: '4px 12px', borderRadius: 99, background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', color: 'var(--accent)', fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.72rem' }}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Desktop sticky enroll card (hidden on mobile — shown below hero) */}
          <div className="hidden lg:block">
            <EnrollCard
              course={course} isFree={isFree} enrolled={enrolled}
              enrolling={enrolling} payError={payError}
              onEnroll={handleEnroll} onGo={goToCourse}
              totalLectures={totalLectures} totalMins={totalMins}
            />
          </div>
        </div>
      </div>

      {/* ── Mobile enroll card ──────────────────────────────────── */}
      <div className="lg:hidden" style={{ padding: '20px 24px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
        <EnrollCard
          course={course} isFree={isFree} enrolled={enrolled}
          enrolling={enrolling} payError={payError}
          onEnroll={handleEnroll} onGo={goToCourse}
          totalLectures={totalLectures} totalMins={totalMins}
        />
      </div>

      {/* ── Body ───────────────────────────────────────────────── */}
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '40px 24px' }}>

        {/* What you'll learn */}
        {whatYouLearn.length > 0 && (
          <section className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: 18 }}>
              What you'll learn
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 24px' }}>
              {whatYouLearn.filter(Boolean).map((item, i) => <CheckItem key={i} text={item} />)}
            </div>
          </section>
        )}

        {/* Requirements */}
        {requirements.length > 0 && (
          <section className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: 16 }}>
              Requirements
            </h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {requirements.map((req, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'Sora,sans-serif', fontWeight: 700, flexShrink: 0 }}>·</span>
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{req}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Curriculum */}
        {sections.length > 0 && (
          <section className="card" style={{ padding: 28, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-primary)' }}>
                Course Curriculum
              </h2>
              <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {sections.length} sections · {totalLectures} lectures · {Math.round(totalMins / 60)}h total
              </span>
            </div>

            {sections.map((section, i) => {
              const vids = section.subSection || section.subSections || [];
              const secMins = vids.reduce((s, v) => s + (Number(v.timeDuration) || 0), 0);
              const isOpen = expandedSec === i;
              return (
                <div key={section._id || i} style={{ borderRadius: 12, border: '1px solid var(--border)', marginBottom: 10, overflow: 'hidden' }}>
                  <button onClick={() => setExpSec(isOpen ? -1 : i)} style={{
                    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 18px', background: isOpen ? 'rgba(6,182,212,0.05)' : 'var(--bg-raised)',
                    border: 'none', cursor: 'pointer', gap: 12, textAlign: 'left',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5"
                        style={{ transform: isOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}>
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                      <span style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                        {section.sectionName || section.title}
                      </span>
                    </div>
                    <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                      {vids.length} lectures · {Math.round(secMins / 60)}h {Math.round(secMins % 60)}m
                    </span>
                  </button>

                  {isOpen && (
                    <div style={{ borderTop: '1px solid var(--border)' }}>
                      {vids.map((vid, j) => (
                        <div key={vid._id || j} style={{
                          display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px',
                          borderBottom: j < vids.length - 1 ? '1px solid var(--border)' : 'none',
                        }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ flexShrink: 0 }}>
                            <circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>
                          </svg>
                          <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.85rem', color: 'var(--text-secondary)', flex: 1 }}>{vid.title}</span>
                          {vid.timeDuration && (
                            <span style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.72rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                              {Math.floor(Number(vid.timeDuration) / 60)}:{String(Math.round(Number(vid.timeDuration) % 60)).padStart(2, '0')}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* About instructor */}
        {course?.instructor && (
          <section className="card" style={{ padding: 28 }}>
            <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: 18 }}>
              Your Instructor
            </h2>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18 }}>
              {course.instructor.image
                ? <img src={course.instructor.image} alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                : <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#0e7490,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.5rem', flexShrink: 0 }}>
                    {(course.instructor.firstName || 'I').charAt(0)}
                  </div>
              }
              <div>
                <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                  {course.instructor.firstName} {course.instructor.lastName}
                </h3>
                {course.instructor.bio && (
                  <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    {course.instructor.bio}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

/* ── Enroll card (shared between desktop sidebar and mobile strip) ── */
const EnrollCard = ({ course, isFree, enrolled, enrolling, payError, onEnroll, onGo, totalLectures, totalMins }) => (
  <div className="card" style={{ padding: 24 }}>
    {/* Thumbnail */}
    {course?.thumbnail && (
      <img src={course.thumbnail} alt="" style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 12, marginBottom: 18 }} />
    )}

    {/* Price */}
    <div style={{ marginBottom: 18 }}>
      <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '2rem', color: isFree ? '#10b981' : 'var(--text-primary)', letterSpacing: '-0.03em' }}>
        {isFree ? 'Free' : `₹${Number(course?.price).toLocaleString('en-IN')}`}
      </p>
    </div>

    {/* CTA */}
    {enrolled ? (
      <button onClick={onGo} className="btn-accent" style={{
        width: '100%', padding: '13px', border: 'none', cursor: 'pointer',
        fontSize: '0.95rem', marginBottom: 14, borderRadius: 12,
        background: 'linear-gradient(135deg,#10b981,#059669)',
      }}>
        Go to Course →
      </button>
    ) : (
      <button onClick={onEnroll} disabled={enrolling} className="btn-accent" style={{
        width: '100%', padding: '13px', border: 'none', cursor: enrolling ? 'not-allowed' : 'pointer',
        fontSize: '0.95rem', marginBottom: 14, borderRadius: 12, opacity: enrolling ? 0.7 : 1,
      }}>
        {enrolling ? 'Processing…' : isFree ? 'Enroll for Free' : `Buy Now · ₹${Number(course?.price).toLocaleString('en-IN')}`}
      </button>
    )}

    {payError && (
      <p style={{ color: '#f87171', fontFamily: 'Nunito,sans-serif', fontSize: '0.8rem', marginBottom: 12, textAlign: 'center' }}>
        {payError}
      </p>
    )}

    {/* Course includes */}
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>This course includes:</p>
      {[
        ['🎬', `${totalLectures} on-demand lectures`],
        ['⏱️', `${Math.round(totalMins / 60)}h ${Math.round(totalMins % 60)}m of video content`],
        ['📱', 'Access on all devices'],
        ['♾️', 'Lifetime access'],
        ['🏆', 'Certificate of completion'],
      ].map(([icon, text]) => (
        <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.9rem' }}>{icon}</span>
          <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{text}</span>
        </div>
      ))}
    </div>
  </div>
);

export default CourseDetailsPage;
