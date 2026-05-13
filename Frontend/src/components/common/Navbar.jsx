import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';

/* ââ Icons âââââââââââââââââââââââââââââââââââââââââââââââââââ */
const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
    <line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
  </svg>
);

const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

const ChevronDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const XIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

/* ââ Component ââââââââââââââââââââââââââââââââââââââââââââââââ */
const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  /* Scroll shadow */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Close dropdown on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* Close mobile nav on route change */
  useEffect(() => setMobileOpen(false), [location]);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const isActive = (path) =>
    location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <>
      <nav
        style={{
          background: scrolled
            ? (isDark ? 'rgba(6,13,26,0.92)' : 'rgba(248,250,252,0.92)')
            : 'transparent',
          borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
          transition: 'all 0.3s ease',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* ââ Logo âââââââââââââââââââââââ */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div
                style={{
                  width: 34, height: 34, borderRadius: 10,
                  background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 0 14px rgba(6,182,212,0.35)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
                className="group-hover:scale-110 group-hover:shadow-glow"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span
                style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1.15rem', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
              >
                ZYN<span style={{ color: 'var(--accent)' }}>OVA</span>
              </span>
            </Link>

            {/* ââ Desktop Links âââââââââââââââ */}
            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className={isActive('/')}>Home</Link>
              <Link to="/browse-courses" className={isActive('/browse-courses')}>Courses</Link>
              {isAuthenticated && (
                <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
              )}
            </div>

            {/* ââ Desktop Right âââââââââââââââ */}
            <div className="hidden md:flex items-center gap-3">

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                style={{
                  width: 38, height: 38, borderRadius: 10,
                  border: '1.5px solid var(--border)',
                  background: 'var(--bg-raised)',
                  color: 'var(--text-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </button>

              {isAuthenticated ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen((o) => !o)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '7px 14px', borderRadius: 10,
                      border: '1.5px solid var(--border)',
                      background: 'var(--bg-raised)',
                      color: 'var(--text-primary)',
                      fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.85rem',
                      cursor: 'pointer', transition: 'all 0.2s ease',
                    }}
                  >
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontSize: '0.75rem', fontWeight: 700,
                    }}>
                      {user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    {user?.firstName || user?.email?.split('@')[0]}
                    <span style={{ transition: 'transform 0.2s', transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', color: 'var(--text-muted)' }}>
                      <ChevronDown />
                    </span>
                  </button>

                  {dropdownOpen && (
                    <div
                      className="animate-scale-in"
                      style={{
                        position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                        width: 200, borderRadius: 12,
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border)',
                        boxShadow: 'var(--shadow-lg)',
                        overflow: 'hidden', zIndex: 100,
                      }}
                    >
                      {[
                        { to: '/dashboard', label: 'Dashboard' },
                        { to: '/profile', label: 'My Profile' },
                      ].map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setDropdownOpen(false)}
                          style={{
                            display: 'block', padding: '10px 16px',
                            fontFamily: 'Sora, sans-serif', fontSize: '0.85rem', fontWeight: 500,
                            color: 'var(--text-secondary)',
                            transition: 'background 0.15s, color 0.15s',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-raised)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                        >
                          {item.label}
                        </Link>
                      ))}
                      <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                      <button
                        onClick={handleLogout}
                        style={{
                          width: '100%', textAlign: 'left', padding: '10px 16px',
                          fontFamily: 'Sora, sans-serif', fontSize: '0.85rem', fontWeight: 500,
                          color: '#f87171', background: 'transparent', cursor: 'pointer',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.08)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn-outline"
                    style={{ padding: '8px 20px', fontSize: '0.875rem', display: 'inline-block', textDecoration: 'none' }}
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    className="btn-accent"
                    style={{ padding: '8px 20px', fontSize: '0.875rem', display: 'inline-block', textDecoration: 'none' }}
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* ââ Mobile Right ââââââââââââââââ */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={toggleTheme}
                style={{
                  width: 36, height: 36, borderRadius: 8,
                  border: '1.5px solid var(--border)',
                  background: 'var(--bg-raised)',
                  color: 'var(--text-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </button>
              <button
                onClick={() => setMobileOpen((o) => !o)}
                style={{
                  width: 36, height: 36, borderRadius: 8,
                  border: '1.5px solid var(--border)',
                  background: 'var(--bg-raised)',
                  color: 'var(--text-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {mobileOpen ? <XIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>

        {/* ââ Mobile Menu ââââââââââââââââââââ */}
        {mobileOpen && (
          <div
            className="md:hidden animate-fade-up"
            style={{
              background: 'var(--bg-surface)',
              borderTop: '1px solid var(--border)',
              padding: '16px',
            }}
          >
            {[
              { to: '/', label: 'Home' },
              { to: '/browse-courses', label: 'Courses' },
              ...(isAuthenticated ? [{ to: '/dashboard', label: 'Dashboard' }, { to: '/profile', label: 'Profile' }] : []),
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  display: 'block', padding: '11px 14px', borderRadius: 10, marginBottom: 4,
                  fontFamily: 'Sora, sans-serif', fontWeight: 500, fontSize: '0.9rem',
                  color: location.pathname === item.to ? 'var(--accent)' : 'var(--text-secondary)',
                  background: location.pathname === item.to ? 'var(--accent-glow)' : 'transparent',
                  textDecoration: 'none',
                }}
              >
                {item.label}
              </Link>
            ))}
            <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                style={{
                  display: 'block', width: '100%', textAlign: 'left', padding: '11px 14px',
                  borderRadius: 10, fontFamily: 'Sora, sans-serif', fontWeight: 500,
                  color: '#f87171', background: 'transparent', cursor: 'pointer',
                }}
              >
                Sign Out
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <Link to="/login" className="btn-outline" style={{ flex: 1, textAlign: 'center', padding: '10px', fontSize: '0.875rem', textDecoration: 'none', display: 'block' }}>Log in</Link>
                <Link to="/signup" className="btn-accent" style={{ flex: 1, textAlign: 'center', padding: '10px', fontSize: '0.875rem', textDecoration: 'none', display: 'block' }}>Sign Up</Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
