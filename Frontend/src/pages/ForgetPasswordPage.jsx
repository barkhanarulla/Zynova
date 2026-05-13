import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/common/Toast';
import api from '../services/api';

const ForgetPasswordPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Email is required');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/forget-password', { email });
      if (response.data.success) {
        setSubmitted(true);
        toast.success('Check your email for reset link');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to send reset link';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-base)',
      padding: 20,
    }}>
      <div style={{
        maxWidth: 420,
        width: '100%',
        background: 'var(--bg-surface)',
        padding: 48,
        borderRadius: 16,
        boxShadow: 'var(--shadow-lg)',
      }}>
        <h1 style={{
          fontSize: '1.8rem',
          fontFamily: 'Sora, sans-serif',
          fontWeight: 800,
          marginBottom: 10,
          color: 'var(--text-primary)',
        }}>
          Reset Password
        </h1>
        <p style={{
          color: 'var(--text-muted)',
          marginBottom: 32,
          fontSize: '0.9rem',
          fontFamily: 'Nunito, sans-serif',
        }}>
          Enter your email address and we'll send you a link to reset your password.
        </p>

        {submitted ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✓</div>
            <h2 style={{
              fontSize: '1.2rem',
              fontWeight: 700,
              marginBottom: 10,
              color: 'var(--text-primary)',
            }}>
              Check Your Email
            </h2>
            <p style={{
              color: 'var(--text-muted)',
              marginBottom: 24,
            }}>
              We've sent a password reset link to <strong>{email}</strong>
            </p>
            <p style={{
              color: 'var(--text-muted)',
              fontSize: '0.85rem',
              marginBottom: 24,
            }}>
              The link expires in 30 minutes. If you don't see it, check your spam folder.
            </p>
            <button
              onClick={() => navigate('/login')}
              style={{
                width: '100%',
                padding: '12px',
                background: 'var(--accent)',
                color: 'white',
                border: 'none',
                borderRadius: 10,
                fontFamily: 'Sora, sans-serif',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{
                padding: 12,
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 8,
                color: '#f87171',
                marginBottom: 20,
                fontSize: '0.85rem',
                fontFamily: 'Nunito, sans-serif',
              }}>
                {error}
              </div>
            )}

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid var(--border)',
                borderRadius: 10,
                marginBottom: 24,
                fontFamily: 'Sora, sans-serif',
                fontSize: '0.9rem',
                boxSizing: 'border-box',
                background: 'var(--bg-base)',
                color: 'var(--text-primary)',
              }}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                background: 'var(--accent)',
                color: 'white',
                border: 'none',
                borderRadius: 10,
                fontFamily: 'Sora, sans-serif',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <p style={{
              textAlign: 'center',
              marginTop: 20,
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              fontFamily: 'Nunito, sans-serif',
            }}>
              Remember your password?{' '}
              <a href="/login" style={{
                color: 'var(--accent)',
                textDecoration: 'none',
                fontWeight: 600,
              }}>
                Back to login
              </a>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgetPasswordPage;
