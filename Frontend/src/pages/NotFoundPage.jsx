// src/pages/NotFoundPage.jsx
// NEW: The original project had no 404 page — React Router would show blank screen.

import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div style={{
    minHeight: '80vh', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    background: 'var(--bg-base)', padding: '40px 24px', textAlign: 'center',
  }}>
    {/* Big 404 */}
    <div style={{
      fontFamily: 'Sora, sans-serif', fontWeight: 800,
      fontSize: 'clamp(6rem, 20vw, 10rem)',
      background: 'linear-gradient(135deg, #67e8f9, #06b6d4)',
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
      lineHeight: 1, letterSpacing: '-0.05em', marginBottom: 16,
    }}>
      404
    </div>

    <h1 style={{
      fontFamily: 'Sora, sans-serif', fontWeight: 800,
      fontSize: 'clamp(1.4rem, 4vw, 2rem)',
      color: 'var(--text-primary)', marginBottom: 12, letterSpacing: '-0.02em',
    }}>
      Page not found
    </h1>
    <p style={{
      color: 'var(--text-muted)', maxWidth: 400, lineHeight: 1.7,
      fontFamily: 'Nunito, sans-serif', marginBottom: 36,
    }}>
      The page you're looking for doesn't exist or has been moved.
      Let's get you back on track.
    </p>

    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
      <Link
        to="/"
        className="btn-accent"
        style={{ padding: '12px 28px', fontSize: '0.9rem', textDecoration: 'none', display: 'inline-block' }}
      >
        ← Go Home
      </Link>
      <Link
        to="/browse-courses"
        className="btn-outline"
        style={{ padding: '12px 28px', fontSize: '0.9rem', textDecoration: 'none', display: 'inline-block' }}
      >
        Browse Courses
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
