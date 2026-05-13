import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';

/* ── Icons ─────────────────────────────────────────────────── */
const icons = {
  Dashboard:      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  'My Courses':   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
  'Create Course': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>,
  'My Learning':  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>,
  Profile:        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Users:          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Analytics:      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  Settings:       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  Support:        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
};

// roles must be lowercase to match the normalised accountType below
const menuItems = [
  { name: 'Dashboard',     path: '/dashboard',           roles: ['student', 'instructor', 'admin'] },
  { name: 'My Courses',    path: '/dashboard/my-courses', roles: ['student', 'instructor'] },
  { name: 'Create Course', path: '/dashboard/create-course', roles: ['instructor'] },
  { name: 'My Learning',   path: '/dashboard/my-learning',  roles: ['student'] },
  { name: 'Users',         path: '/dashboard/users',        roles: ['admin'] },
  { name: 'Analytics',     path: '/dashboard/analytics',    roles: ['admin', 'instructor'] },
  { name: 'Profile',       path: '/profile',                roles: ['student', 'instructor', 'admin'] },
  { name: 'Settings',      path: '/dashboard/settings',     roles: ['student', 'instructor', 'admin'] },
  { name: 'Support',       path: '/dashboard/support',      roles: ['student', 'instructor', 'admin'] },
];

// Split point: items before this index go under "Main Menu", the rest under "Account"
const ACCOUNT_ITEMS = ['Profile', 'Settings', 'Support'];

const SunIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/>
    <line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
    <line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
  </svg>
);
const MoonIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

/* ── Component ──────────────────────────────────────────────── */
const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location  = useLocation();
  const navigate  = useNavigate();

  // FIX: backend stores accountType ("Student" | "Instructor" | "Admin"), not role.
  // Normalise to lowercase so it matches the roles arrays above.
  const userRole = (user?.accountType || user?.role || 'student').toLowerCase();

  // FIX: was filtering on user?.role which is always undefined → empty menu
  const filteredMenu = menuItems.filter(
    (item) => userRole && item.roles.includes(userRole)
  );

  const mainItems    = filteredMenu.filter((i) => !ACCOUNT_ITEMS.includes(i.name));
  const accountItems = filteredMenu.filter((i) => ACCOUNT_ITEMS.includes(i.name));

  // FIX: backend returns firstName + lastName, not a single `name` field
  const displayName  = user
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || 'User'
    : 'User';
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  const NavLink = ({ item }) => {
    const active = location.pathname === item.path;
    return (
      <Link
        to={item.path}
        onClick={() => setIsOpen(false)}
        className="sidebar-link"
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '9px 12px', borderRadius: 10, marginBottom: 2,
          textDecoration: 'none',
          background: active ? 'rgba(6,182,212,0.12)' : 'transparent',
          color: active ? 'var(--accent)' : 'var(--text-secondary)',
          fontFamily: 'Sora, sans-serif', fontWeight: active ? 700 : 500,
          fontSize: '0.85rem', transition: 'all 0.15s',
          border: active ? '1px solid rgba(6,182,212,0.25)' : '1px solid transparent',
        }}
      >
        <span style={{ color: active ? 'var(--accent)' : 'var(--text-muted)', flexShrink: 0 }}>
          {icons[item.name]}
        </span>
        {item.name}
      </Link>
    );
  };

  const SidebarContent = () => (
    <aside style={{
      width: 260, height: '100%',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>

      {/* Logo */}
      <div style={{
        padding: '20px 20px 16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 12px rgba(6,182,212,0.3)',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span style={{
            fontFamily: 'Sora, sans-serif', fontWeight: 700,
            fontSize: '1rem', color: 'var(--text-primary)',
          }}>
            ZYN<span style={{ color: 'var(--accent)' }}>OVA</span>
          </span>
        </Link>

        {/* Close button (mobile only) */}
        <button
          className="lg:hidden"
          onClick={() => setIsOpen(false)}
          style={{
            background: 'transparent', border: 'none',
            color: 'var(--text-muted)', cursor: 'pointer',
            display: 'flex', alignItems: 'center',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* User info */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user?.image ? (
            <img
              src={user.image}
              alt={displayName}
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
          ) : (
            <div style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem',
              boxShadow: '0 0 12px rgba(6,182,212,0.25)',
            }}>
              {avatarLetter}
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <p style={{
              fontFamily: 'Sora, sans-serif', fontWeight: 700,
              fontSize: '0.9rem', color: 'var(--text-primary)',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {displayName}
            </p>
            <p style={{
              fontSize: '0.72rem', color: 'var(--accent)',
              fontFamily: 'Sora, sans-serif', fontWeight: 600,
              textTransform: 'capitalize', letterSpacing: '0.04em',
            }}>
              {userRole}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {mainItems.length > 0 && (
          <>
            <p style={{
              fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.65rem',
              letterSpacing: '0.12em', textTransform: 'uppercase',
              color: 'var(--text-muted)', padding: '8px 8px 6px', marginBottom: 4,
            }}>
              Main Menu
            </p>
            {mainItems.map((item) => <NavLink key={item.path} item={item} />)}
          </>
        )}

        {accountItems.length > 0 && (
          <>
            <div style={{ height: 1, background: 'var(--border)', margin: '12px 8px' }} />
            <p style={{
              fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.65rem',
              letterSpacing: '0.12em', textTransform: 'uppercase',
              color: 'var(--text-muted)', padding: '8px 8px 6px', marginBottom: 4,
            }}>
              Account
            </p>
            {accountItems.map((item) => <NavLink key={item.path} item={item} />)}
          </>
        )}
      </nav>

      {/* Bottom bar */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 10, marginBottom: 8,
            background: 'var(--bg-raised)', border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
            fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.82rem',
            cursor: 'pointer', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 10,
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)',
            color: '#f87171',
            fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.82rem',
            cursor: 'pointer', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 30,
          }}
          className="lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile sliding sidebar */}
      <div
        className="lg:hidden"
        style={{
          position: 'fixed', left: 0, top: 0, bottom: 0,
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
          zIndex: 40,
        }}
      >
        <SidebarContent />
      </div>

      {/* Desktop static sidebar */}
      <div className="hidden lg:block" style={{ width: 260, flexShrink: 0 }}>
        <div style={{ position: 'sticky', top: 64, height: 'calc(100vh - 64px)' }}>
          <SidebarContent />
        </div>
      </div>
    </>
  );
};

export default Sidebar;
