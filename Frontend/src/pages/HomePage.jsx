import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/* ── Intersection Observer hook ─────────────────────────────── */
const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
};

/* ── Animated counter ───────────────────────────────────────── */
const Counter = ({ target, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView();
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

/* ── Feature card data ──────────────────────────────────────── */
const features = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
      </svg>
    ),
    title: 'Expert Instructors',
    desc: 'Learn from seasoned professionals who bring real-world experience directly into every lesson.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
      </svg>
    ),
    title: 'Learn Anywhere',
    desc: 'Access your courses on any device — desktop, tablet, or phone — seamlessly and without interruption.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
      </svg>
    ),
    title: 'Certification',
    desc: 'Earn industry-recognised certificates that give your career the credibility it deserves.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
    title: 'Track Progress',
    desc: 'Detailed dashboards and visual progress tracking keep you motivated and on the right path.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    title: 'Community',
    desc: 'Join a vibrant community of learners, collaborate on projects, and grow together.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ),
    title: 'Top Quality',
    desc: 'Every course is rigorously reviewed to ensure the highest teaching standards and content quality.',
  },
];

const stats = [
  { target: 50000, suffix: '+', label: 'Students Enrolled' },
  { target: 1200, suffix: '+', label: 'Courses Available' },
  { target: 350, suffix: '+', label: 'Expert Instructors' },
  { target: 98, suffix: '%', label: 'Satisfaction Rate' },
];

/* ── Component ──────────────────────────────────────────────── */
const HomePage = () => {
  const [featRef, featInView] = useInView();
  const [statsRef, statsInView] = useInView();

  return (
    <div style={{ background: 'var(--bg-base)' }}>

      {/* ════════════════════════════════════
          HERO
      ════════════════════════════════════ */}
      <section
        style={{
          position: 'relative', overflow: 'hidden',
          minHeight: '92vh', display: 'flex', alignItems: 'center',
        }}
      >
        {/* Gradient background */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'var(--bg-base)',
        }} />

        {/* Glowing orbs */}
        <div style={{
          position: 'absolute', top: '-10%', right: '-5%',
          width: 700, height: 700, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-15%', left: '-8%',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14,116,144,0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Grid pattern overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          opacity: 0.4,
          pointerEvents: 'none',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
        }} />

        {/* Floating badge */}
        <div
          className="animate-float"
          style={{
            position: 'absolute', top: '18%', right: '8%',
            background: 'var(--bg-surface)', border: '1px solid var(--border)',
            borderRadius: 16, padding: '14px 20px',
            boxShadow: 'var(--shadow-lg)',
            display: 'none',
          }}
        >
          {/* hidden on mobile, visible on larger screens via inline style below */}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative" style={{ zIndex: 1 }}>
          <div style={{ maxWidth: 780, margin: '0 auto', textAlign: 'center', paddingTop: 80, paddingBottom: 80 }}>

            {/* Label pill */}
            <div
              className="animate-fade-up"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)',
                borderRadius: 99, padding: '6px 16px', marginBottom: 28,
              }}
            >
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 2s infinite' }} />
              <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.78rem', color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                The Future of Learning
              </span>
            </div>

            {/* Headline */}
            <h1
              className="animate-fade-up delay-100"
              style={{
                fontFamily: 'Sora, sans-serif', fontWeight: 800,
                fontSize: 'clamp(2.6rem, 6vw, 5rem)',
                lineHeight: 1.08, letterSpacing: '-0.03em',
                color: 'var(--text-primary)',
                marginBottom: 24,
              }}
            >
              Master Skills That{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 50%, #0e7490 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Define Careers
              </span>
            </h1>

            {/* Subheading */}
            <p
              className="animate-fade-up delay-200"
              style={{
                fontFamily: 'Nunito, sans-serif', fontWeight: 400,
                fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
                color: 'var(--text-secondary)', lineHeight: 1.75,
                maxWidth: 580, margin: '0 auto 40px',
              }}
            >
              ZYNOVA delivers world-class courses in tech, business, and creative skills —
              taught by experts, built for the ambitious.
            </p>

            {/* CTA buttons */}
            <div className="animate-fade-up delay-300" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                to="/browse-courses"
                className="btn-accent"
                style={{
                  padding: '14px 32px', fontSize: '0.95rem',
                  textDecoration: 'none', display: 'inline-block',
                  boxShadow: '0 8px 28px rgba(6,182,212,0.3)',
                }}
              >
                Explore Courses →
              </Link>
              <Link
                to="/signup"
                className="btn-outline"
                style={{
                  padding: '14px 32px', fontSize: '0.95rem',
                  textDecoration: 'none', display: 'inline-block',
                }}
              >
                Start for Free
              </Link>
            </div>

            {/* Social proof */}
            <div
              className="animate-fade-up delay-400"
              style={{
                marginTop: 52, display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: 20, flexWrap: 'wrap',
              }}
            >
              {/* Avatars */}
              <div style={{ display: 'flex' }}>
                {['#06b6d4','#0e7490','#155e75','#164e63'].map((c, i) => (
                  <div key={i} style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: c, border: '2px solid var(--bg-base)',
                    marginLeft: i === 0 ? 0 : -10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontSize: '0.7rem', fontWeight: 700,
                  }}>
                    {['AK','RJ','PK','SM'][i]}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ display: 'flex', gap: 2, marginBottom: 2 }}>
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="#fbbf24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  ))}
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif' }}>
                  Trusted by <strong style={{ color: 'var(--text-secondary)' }}>50,000+</strong> learners worldwide
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 100,
          background: 'linear-gradient(transparent, var(--bg-base))',
          pointerEvents: 'none',
        }} />
      </section>

      {/* ════════════════════════════════════
          STATS
      ════════════════════════════════════ */}
      <section style={{ padding: '64px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={statsRef}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 32 }}
          >
            {stats.map((s, i) => (
              <div
                key={i}
                className={statsInView ? 'animate-fade-up' : ''}
                style={{
                  textAlign: 'center',
                  animationDelay: `${i * 100}ms`,
                  animationFillMode: 'both',
                  opacity: statsInView ? undefined : 0,
                }}
              >
                <div style={{
                  fontFamily: 'Sora, sans-serif', fontWeight: 800,
                  fontSize: 'clamp(2rem, 4vw, 2.8rem)',
                  background: 'linear-gradient(135deg, #67e8f9, #06b6d4)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  letterSpacing: '-0.03em',
                }}>
                  <Counter target={s.target} suffix={s.suffix} />
                </div>
                <p style={{ fontFamily: 'Nunito, sans-serif', color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: 4 }}>
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          FEATURES
      ════════════════════════════════════ */}
      <section style={{ padding: '100px 0' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section header */}
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p className="section-label" style={{ marginBottom: 12 }}>Why ZYNOVA</p>
            <h2 style={{
              fontFamily: 'Sora, sans-serif', fontWeight: 800,
              fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
              color: 'var(--text-primary)', letterSpacing: '-0.025em',
              marginBottom: 16,
            }}>
              Everything you need to level up
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 520, margin: '0 auto', lineHeight: 1.7 }}>
              A platform built not just for learning — but for transformation.
            </p>
          </div>

          {/* Feature grid */}
          <div
            ref={featRef}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}
          >
            {features.map((f, i) => (
              <div
                key={i}
                className={`card ${featInView ? 'animate-fade-up' : ''}`}
                style={{
                  padding: '32px', cursor: 'default',
                  animationDelay: `${i * 80}ms`,
                  animationFillMode: 'both',
                  opacity: featInView ? undefined : 0,
                }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent)', marginBottom: 20,
                  transition: 'all 0.2s ease',
                }}>
                  {f.icon}
                </div>
                <h3 style={{
                  fontFamily: 'Sora, sans-serif', fontWeight: 700,
                  fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: 10,
                }}>
                  {f.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9rem' }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          CTA BANNER
      ════════════════════════════════════ */}
      <section style={{ padding: '80px 0' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{
            position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(135deg, #0e7490 0%, #06b6d4 50%, #0891b2 100%)',
            borderRadius: 24, padding: 'clamp(40px, 6vw, 72px)',
            textAlign: 'center',
          }}>
            {/* Inner noise/texture */}
            <div style={{
              position: 'absolute', inset: 0, opacity: 0.06,
              backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'white\' fill-opacity=\'1\' fill-rule=\'evenodd\'%3E%3Ccircle cx=\'3\' cy=\'3\' r=\'1.5\'/%3E%3Ccircle cx=\'23\' cy=\'23\' r=\'1.5\'/%3E%3C/g%3E%3C/svg%3E")',
              pointerEvents: 'none',
            }} />
            {/* Glow orbs */}
            <div style={{
              position: 'absolute', top: -80, right: -80,
              width: 300, height: 300, borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)', pointerEvents: 'none',
            }} />
            <div style={{
              position: 'absolute', bottom: -60, left: -60,
              width: 240, height: 240, borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)', pointerEvents: 'none',
            }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 style={{
                fontFamily: 'Sora, sans-serif', fontWeight: 800,
                fontSize: 'clamp(1.6rem, 4vw, 2.6rem)',
                color: 'white', letterSpacing: '-0.02em', marginBottom: 16,
              }}>
                Start your learning journey today
              </h2>
              <p style={{
                color: 'rgba(255,255,255,0.8)', fontSize: '1rem',
                maxWidth: 480, margin: '0 auto 36px', lineHeight: 1.7,
              }}>
                Join over 50,000 students already building their future with ZYNOVA.
              </p>
              <Link
                to="/signup"
                style={{
                  display: 'inline-block',
                  background: 'white', color: '#0e7490',
                  fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.95rem',
                  padding: '14px 36px', borderRadius: 12,
                  textDecoration: 'none',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; }}
              >
                Create Free Account →
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
