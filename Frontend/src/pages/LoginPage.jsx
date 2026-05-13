import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const EyeIcon = ({ open }) => open
  ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
  : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;

const InputField = ({ label, type = 'text', value, onChange, placeholder, required, extra }) => {
  const [show, setShow] = useState(false);
  const isPass = type === 'password';
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{
        display: 'block', fontFamily: 'Sora, sans-serif', fontWeight: 600,
        fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8,
        letterSpacing: '0.02em',
      }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <input
          type={isPass && show ? 'text' : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="input-field"
          style={{ paddingRight: isPass ? 44 : 16 }}
        />
        {isPass && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              background: 'transparent', border: 'none', color: 'var(--text-muted)',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
            }}
          >
            <EyeIcon open={show} />
          </button>
        )}
      </div>
      {extra}
    </div>
  );
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'stretch',
      background: 'var(--bg-base)',
    }}>

      {/* ── Left panel (decorative) ── */}
      <div
        className="hidden lg:flex"
        style={{
          flex: 1, position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(135deg, #060d1a 0%, #0d1b2e 40%, #0e7490 100%)',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: 60,
        }}
      >
        {/* Background orbs */}
        <div style={{
          position: 'absolute', top: '10%', right: '10%',
          width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,182,212,0.2) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: '5%', left: '-5%',
          width: 350, height: 350, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14,116,144,0.15) 0%, transparent 70%)',
        }} />

        {/* Grid */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(6,182,212,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.06) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          {/* Logo */}
          <div style={{ marginBottom: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 28px rgba(6,182,212,0.4)',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: 'white' }}>
              ZYN<span style={{ color: '#67e8f9' }}>OVA</span>
            </span>
          </div>

          <h2 style={{
            fontFamily: 'Sora, sans-serif', fontWeight: 800,
            fontSize: '2.2rem', color: 'white', lineHeight: 1.2, marginBottom: 20,
          }}>
            Welcome back to your learning journey
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem', lineHeight: 1.7, maxWidth: 380 }}>
            Thousands of students trust ZYNOVA to build skills that matter.
            Pick up right where you left off.
          </p>

          {/* Testimonial */}
          <div style={{
            marginTop: 52, padding: '24px', borderRadius: 16,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            textAlign: 'left',
          }}>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontStyle: 'italic', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 16 }}>
              "ZYNOVA completely changed my career. I went from a beginner to landing my first dev role in 8 months."
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, #06b6d4, #0e7490)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.85rem',
              }}>AK</div>
              <div>
                <p style={{ color: 'white', fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.85rem' }}>Arjun Kumar</p>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>Frontend Developer</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right panel (form) ── */}
      <div style={{
        width: '100%', maxWidth: 480,
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: 'clamp(32px, 6vw, 64px)',
        background: 'var(--bg-surface)',
        borderLeft: '1px solid var(--border)',
      }}>
        <div className="animate-fade-up">

          {/* Mobile logo */}
          <div className="lg:hidden" style={{ marginBottom: 40, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              ZYN<span style={{ color: 'var(--accent)' }}>OVA</span>
            </span>
          </div>

          <h1 style={{
            fontFamily: 'Sora, sans-serif', fontWeight: 800,
            fontSize: '1.8rem', color: 'var(--text-primary)',
            letterSpacing: '-0.025em', marginBottom: 8,
          }}>
            Sign in
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: 36, fontFamily: 'Nunito, sans-serif' }}>
            New to ZYNOVA?{' '}
            <Link to="/signup" style={{ color: 'var(--accent)', fontWeight: 700, textDecoration: 'none' }}>
              Create an account
            </Link>
          </p>

          {error && (
            <div style={{
              padding: '12px 16px', borderRadius: 10, marginBottom: 20,
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              color: '#f87171', fontFamily: 'Nunito, sans-serif', fontSize: '0.875rem',
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <InputField
              label="Email address"
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              required
            />
            <InputField
              label="Password"
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              required
              extra={
                <div style={{ textAlign: 'right', marginTop: 6 }}>
                  <a href="#" style={{ fontSize: '0.78rem', color: 'var(--accent)', fontFamily: 'Sora, sans-serif', fontWeight: 600, textDecoration: 'none' }}>
                    Forgot password?
                  </a>
                </div>
              }
            />

            <button
              type="submit"
              disabled={loading}
              className="btn-accent"
              style={{
                width: '100%', padding: '14px', fontSize: '0.95rem',
                marginTop: 8, cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {loading ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Signing in…
                </>
              ) : 'Sign in →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
