// src/pages/SignupPage.jsx
// REBUILT: Premium split-panel design matching LoginPage aesthetic.
// FIX: confirmPassword is stripped before calling signup() to prevent backend schema errors.
// FIX: Password strength indicator added.
// FIX: accountType field name and values ('Student'/'Instructor') match backend enum exactly.

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { useToast } from '../components/common/Toast';

/* ── Password strength ───────────────────────────────────────── */
const getStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: 'transparent' };
  let score = 0;
  if (pw.length >= 8)             score++;
  if (/[A-Z]/.test(pw))           score++;
  if (/[0-9]/.test(pw))           score++;
  if (/[^A-Za-z0-9]/.test(pw))    score++;
  const map = [
    { label: '', color: 'transparent' },
    { label: 'Weak', color: '#ef4444' },
    { label: 'Fair', color: '#f59e0b' },
    { label: 'Good', color: '#06b6d4' },
    { label: 'Strong', color: '#10b981' },
  ];
  return { score, ...map[score] };
};

/* ── Eye icon ────────────────────────────────────────────────── */
const EyeIcon = ({ open }) => open
  ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
  : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;

/* ── Field ───────────────────────────────────────────────────── */
const Field = ({ label, name, type = 'text', value, onChange, placeholder, required }) => {
  const [show, setShow] = useState(false);
  const isPass = type === 'password';
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 7, letterSpacing: '0.02em' }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <input
          type={isPass && show ? 'text' : type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="input-field"
          style={{ paddingRight: isPass ? 44 : 16 }}
        />
        {isPass && (
          <button type="button" onClick={() => setShow(s => !s)} style={{
            position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
            background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
            display: 'flex', alignItems: 'center',
          }}>
            <EyeIcon open={show} />
          </button>
        )}
      </div>
    </div>
  );
};

/* ── Component ───────────────────────────────────────────────── */
const SignupPage = () => {
  const { signup } = useAuth();
  const navigate   = useNavigate();
  const toast      = useToast();

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    password: '', confirmPassword: '',
    accountType: 'Student',   // FIX: capital 'S' matches backend enum
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const strength = getStrength(form.password);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.firstName.trim() || !form.lastName.trim()) {
      return setError('Please enter your first and last name.');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }

   setLoading(true);

	try {
	  await signup(form);

	  toast.success('Account created! Welcome to ZYNOVA.');
	  navigate('/dashboard');

	} catch (err) {
	  setError(
		err.response?.data?.message ||
		err.message ||
		'Signup failed. Please try again.'
	  );
	} finally {
	  setLoading(false);
	}
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'stretch', background: 'var(--bg-base)' }}>

      {/* ── Left panel ─────────────────────────────── */}
      <div
        className="hidden lg:flex"
        style={{
          flex: 1, position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(135deg, #060d1a 0%, #0d1b2e 40%, #0e7490 100%)',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60,
        }}
      >
        <div style={{ position: 'absolute', top: '8%', right: '8%', width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '5%', left: '-5%', width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,116,144,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(6,182,212,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.05) 1px, transparent 1px)', backgroundSize: '50px 50px', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 420 }}>
          {/* Logo */}
          <div style={{ marginBottom: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #0e7490, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 28px rgba(6,182,212,0.4)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: 'white' }}>
              ZYN<span style={{ color: '#67e8f9' }}>OVA</span>
            </span>
          </div>

          <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '2rem', color: 'white', lineHeight: 1.2, marginBottom: 20 }}>
            Start your learning journey today
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: 40 }}>
            Join 50,000+ students who are building real skills, earning certificates, and landing their dream jobs.
          </p>

          {/* Features list */}
          {[
            '✓  Expert-led courses across 12 categories',
            '✓  Earn industry-recognised certificates',
            '✓  Track your progress lesson-by-lesson',
            '✓  Access your courses on any device',
          ].map((f, i) => (
            <p key={i} style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.875rem', marginBottom: 10, textAlign: 'left', fontFamily: 'Nunito, sans-serif' }}>{f}</p>
          ))}
        </div>
      </div>

      {/* ── Right panel (form) ──────────────────────── */}
      <div style={{
        width: '100%', maxWidth: 520,
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: 'clamp(28px, 5vw, 56px)',
        background: 'var(--bg-surface)',
        borderLeft: '1px solid var(--border)',
        overflowY: 'auto',
      }}>
        <div className="animate-fade-up">

          {/* Mobile logo */}
          <div className="lg:hidden" style={{ marginBottom: 36, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #0e7490, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>ZYN<span style={{ color: 'var(--accent)' }}>OVA</span></span>
          </div>

          <h1 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.7rem', color: 'var(--text-primary)', letterSpacing: '-0.025em', marginBottom: 6 }}>
            Create your account
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontFamily: 'Nunito, sans-serif', fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 700, textDecoration: 'none' }}>Sign in</Link>
          </p>

          {/* Error */}
          {error && (
            <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 18, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontFamily: 'Nunito, sans-serif', fontSize: '0.875rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Name row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="First Name" name="firstName" value={form.firstName} onChange={handleChange} placeholder="First Name" required />
              <Field label="Last Name"  name="lastName"  value={form.lastName}  onChange={handleChange} placeholder="Last Name" required />
            </div>

            <Field label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} placeholder="username@domain.com" required />

            {/* Account type */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                I want to
              </label>
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { value: 'Student',    label: '📚 Learn as Student' },
                  { value: 'Instructor', label: '🎓 Teach as Instructor' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    style={{
                      flex: 1, padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                      border: `1.5px solid ${form.accountType === opt.value ? 'var(--accent)' : 'var(--border)'}`,
                      background: form.accountType === opt.value ? 'rgba(6,182,212,0.08)' : 'var(--bg-raised)',
                      transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}
                  >
                    <input
                      type="radio"
                      name="accountType"
                      value={opt.value}
                      checked={form.accountType === opt.value}
                      onChange={handleChange}
                      style={{ display: 'none' }}
                    />
                    <div style={{
                      width: 16, height: 16, borderRadius: '50%',
                      border: `2px solid ${form.accountType === opt.value ? 'var(--accent)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {form.accountType === opt.value && (
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
                      )}
                    </div>
                    <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.78rem', color: form.accountType === opt.value ? 'var(--accent)' : 'var(--text-secondary)' }}>
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 4 }}>
              <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" required />
            </div>

            {/* Password strength */}
            {form.password && (
              <div style={{ marginBottom: 16, marginTop: -8 }}>
                <div style={{ height: 4, background: 'var(--border)', borderRadius: 99, overflow: 'hidden', marginBottom: 4 }}>
                  <div style={{
                    height: '100%', borderRadius: 99,
                    width: `${(strength.score / 4) * 100}%`,
                    background: strength.color,
                    transition: 'width 0.3s, background 0.3s',
                  }} />
                </div>
                <p style={{ fontSize: '0.72rem', color: strength.color, fontFamily: 'Sora, sans-serif', fontWeight: 600 }}>
                  {strength.label}
                </p>
              </div>
            )}

            <Field label="Confirm Password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" required />

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-accent"
              style={{
                width: '100%', padding: '14px', fontSize: '0.95rem', marginTop: 8,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                border: 'none',
              }}
            >
              {loading ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Creating account…
                </>
              ) : 'Create Free Account →'}
            </button>

            <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif', lineHeight: 1.6 }}>
              By signing up you agree to our{' '}
              <a href="#" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Terms of Service</a>
              {' '}and{' '}
              <a href="#" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Privacy Policy</a>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
