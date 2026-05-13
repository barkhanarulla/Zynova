import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import { useToast } from '../../components/common/Toast';

const Skeleton = ({ h = 16, w = '100%', radius = 6 }) => (
  <div style={{
    height: h, width: w, borderRadius: radius,
    background: 'linear-gradient(90deg,var(--bg-raised) 25%,var(--border) 50%,var(--bg-raised) 75%)',
    backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
  }} />
);

const Badge = ({ type }) => {
  const map = {
    Student:    { bg: 'rgba(6,182,212,0.12)',  color: '#06b6d4', border: 'rgba(6,182,212,0.25)' },
    Instructor: { bg: 'rgba(139,92,246,0.12)', color: '#8b5cf6', border: 'rgba(139,92,246,0.25)' },
    Admin:      { bg: 'rgba(239,68,68,0.12)',  color: '#ef4444', border: 'rgba(239,68,68,0.25)' },
  };
  const s = map[type] || map.Student;
  return (
    <span style={{
      fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.65rem',
      padding: '3px 10px', borderRadius: 99, textTransform: 'capitalize',
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>{type}</span>
  );
};

const UsersPage = () => {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await adminService.getAllUsers();
        setUsers(data.users || data || mockUsers);
      } catch {
        setUsers(mockUsers);
        toast.info('Showing demo data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleToggle = async (userId) => {
    setActionLoading(userId + '_toggle');
    try {
      await adminService.toggleUserStatus(userId);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, active: !u.active } : u));
      toast.success('User status updated');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (userId) => {
    setActionLoading(userId + '_delete');
    setConfirmDelete(null);
    try {
      await adminService.deleteUser(userId);
      setUsers(prev => prev.filter(u => u._id !== userId));
      toast.success('User deleted');
    } catch {
      toast.error('Failed to delete user');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = users.filter(u => {
    const name = `${u.firstName} ${u.lastName}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'All' || u.accountType === roleFilter;
    return matchSearch && matchRole;
  });

  const stats = {
    total: users.length,
    students: users.filter(u => u.accountType === 'Student').length,
    instructors: users.filter(u => u.accountType === 'Instructor').length,
    active: users.filter(u => u.active !== false).length,
  };

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <p style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
          Admin Panel
        </p>
        <h1 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
          User Management
        </h1>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 14, marginBottom: 28 }}>
        {loading ? [1, 2, 3, 4].map(i => (
          <div key={i} className="card" style={{ padding: 20 }}><Skeleton h={14} w={80} /><div style={{ height: 8 }} /><Skeleton h={30} w={50} /></div>
        )) : [
          { label: 'Total Users', value: stats.total, color: '#06b6d4' },
          { label: 'Students', value: stats.students, color: '#8b5cf6' },
          { label: 'Instructors', value: stats.instructors, color: '#f59e0b' },
          { label: 'Active', value: stats.active, color: '#10b981' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: 20 }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontFamily: 'Nunito,sans-serif', marginBottom: 8 }}>{s.label}</p>
            <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.7rem', color: s.color, letterSpacing: '-0.03em' }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search & filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email--¦"
            style={{
              width: '100%', padding: '10px 14px 10px 38px', borderRadius: 10, boxSizing: 'border-box',
              border: '1px solid var(--border)', background: 'var(--bg-raised)',
              color: 'var(--text-primary)', fontFamily: 'Nunito,sans-serif', fontSize: '0.875rem', outline: 'none',
            }} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['All', 'Student', 'Instructor', 'Admin'].map(r => (
            <button key={r} onClick={() => setRoleFilter(r)} style={{
              padding: '8px 16px', borderRadius: 99, border: 'none', cursor: 'pointer',
              fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.78rem',
              background: roleFilter === r ? 'var(--accent)' : 'var(--bg-raised)',
              color: roleFilter === r ? 'white' : 'var(--text-muted)',
            }}>{r}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 24 }}>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                <Skeleton h={36} w={36} radius={99} />
                <div style={{ flex: 1 }}><Skeleton h={13} w="40%" /><div style={{ height: 6 }} /><Skeleton h={10} w="28%" /></div>
                <Skeleton h={24} w={70} radius={99} />
                <Skeleton h={30} w={80} radius={8} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
              {search || roleFilter !== 'All' ? 'No users match your search.' : 'No users found.'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-raised)' }}>
                  {['User', 'Role', 'Email', 'Joined', 'Status', 'Actions'].map(h => (
                    <th key={h} style={{
                      padding: '12px 20px', textAlign: 'left',
                      fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.68rem',
                      letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)',
                      borderBottom: '1px solid var(--border)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => {
                  const name = `${u.firstName} ${u.lastName}`.trim();
                  const initials = `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase();
                  const isActive = u.active !== false;
                  const togglingThis = actionLoading === u._id + '_toggle';
                  const deletingThis = actionLoading === u._id + '_delete';
                  return (
                    <tr key={u._id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 ? 'var(--bg-raised)' : 'transparent' }}>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {u.image ? (
                            <img src={u.image} alt={name} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{
                              width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                              background: 'linear-gradient(135deg,#0e7490,#06b6d4)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: 'white', fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.8rem',
                            }}>{initials || 'U'}</div>
                          )}
                          <div>
                            <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{name || 'Unknown'}</p>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px 20px' }}><Badge type={u.accountType} /></td>
                      <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: '0.82rem', fontFamily: 'Nunito,sans-serif' }}>{u.email}</td>
                      <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'Nunito,sans-serif' }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '---'}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{
                          fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.65rem',
                          padding: '3px 10px', borderRadius: 99,
                          background: isActive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.1)',
                          color: isActive ? '#10b981' : '#f87171',
                          border: `1px solid ${isActive ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.2)'}`,
                        }}>{isActive ? 'Active' : 'Inactive'}</span>
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => handleToggle(u._id)} disabled={!!actionLoading}
                            style={{
                              padding: '5px 12px', borderRadius: 7, border: '1px solid var(--border)',
                              background: 'var(--bg-raised)', cursor: 'pointer',
                              fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.72rem', color: 'var(--text-secondary)',
                              opacity: togglingThis ? 0.5 : 1,
                            }}>
                            {togglingThis ? '--¦' : isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button onClick={() => setConfirmDelete(u._id)} disabled={!!actionLoading}
                            style={{
                              padding: '5px 10px', borderRadius: 7,
                              border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.08)',
                              cursor: 'pointer', fontFamily: 'Sora,sans-serif', fontWeight: 600,
                              fontSize: '0.72rem', color: '#f87171',
                              opacity: deletingThis ? 0.5 : 1,
                            }}>
                            {deletingThis ? '--¦' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
        }} onClick={() => setConfirmDelete(null)}>
          <div className="card" style={{ padding: 32, maxWidth: 400, width: '90%', textAlign: 'center' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
            </div>
            <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 10 }}>Delete User?</h3>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif', fontSize: '0.875rem', marginBottom: 24 }}>
              This action cannot be undone. The user and all their data will be permanently removed.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setConfirmDelete(null)} style={{
                flex: 1, padding: '10px', borderRadius: 10, border: '1px solid var(--border)',
                background: 'var(--bg-raised)', color: 'var(--text-secondary)',
                fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer',
              }}>Cancel</button>
              <button onClick={() => handleDelete(confirmDelete)} style={{
                flex: 1, padding: '10px', borderRadius: 10, border: 'none',
                background: '#ef4444', color: 'white',
                fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
              }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const mockUsers = [
  { _id: 'u1', firstName: 'Priya', lastName: 'Sharma', email: 'priya@example.com', accountType: 'Student', active: true, createdAt: '2025-12-01' },
  { _id: 'u2', firstName: 'Arjun', lastName: 'Kumar', email: 'arjun@example.com', accountType: 'Instructor', active: true, createdAt: '2025-11-15' },
  { _id: 'u3', firstName: 'Rahul', lastName: 'Verma', email: 'rahul@example.com', accountType: 'Student', active: false, createdAt: '2025-10-20' },
  { _id: 'u4', firstName: 'Sneha', lastName: 'Patel', email: 'sneha@example.com', accountType: 'Instructor', active: true, createdAt: '2025-09-05' },
  { _id: 'u5', firstName: 'Dev', lastName: 'Admin', email: 'admin@zynova.com', accountType: 'Admin', active: true, createdAt: '2025-08-01' },
];

export default UsersPage;
