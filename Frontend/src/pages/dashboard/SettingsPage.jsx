import React, { useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../components/common/Toast';
import useAuth from '../../hooks/useAuth';

const Label = ({ children }) => (
  <label style={{
    display: 'block', fontFamily: 'Sora,sans-serif', fontWeight: 600,
    fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8,
  }}>{children}</label>
);

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 10, boxSizing: 'border-box',
  border: '1px solid var(--border)', background: 'var(--bg-raised)',
  color: 'var(--text-primary)', fontFamily: 'Nunito,sans-serif', fontSize: '0.9rem',
  outline: 'none', transition: 'border-color 0.2s',
};

const SectionCard = ({ title, subtitle, children }) => (
  <div className="card" style={{ padding: 28, marginBottom: 20 }}>
    <div style={{ marginBottom: 24, paddingBottom: 18, borderBottom: '1px solid var(--border)' }}>
      <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 4 }}>{title}</h2>
      {subtitle && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>{subtitle}</p>}
    </div>
    {children}
  </div>
);

const Toggle = ({ checked, onChange, label, description }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 18 }}>
    <div>
      <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 3 }}>{label}</p>
      {description && <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{description}</p>}
    </div>
    <button onClick={() => onChange(!checked)} style={{
      width: 44, height: 24, borderRadius: 99, border: 'none', cursor: 'pointer', flexShrink: 0,
      background: checked ? 'var(--accent)' : 'var(--bg-raised)',
      border: `1px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
      position: 'relative', transition: 'all 0.25s',
    }}>
      <div style={{
        position: 'absolute', top: 2, left: checked ? 22 : 2,
        width: 18, height: 18, borderRadius: '50%', background: 'white',
        transition: 'left 0.25s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
      }} />
    </button>
  </div>
);

const SettingsPage = () => {
  const { user, logout } = useAuth();
  const toast = useToast();

  // Password change
  const [pwForm, setPwForm]   = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw, setShowPw]   = useState({ current: false, new: false, confirm: false });

  // Notifications
  const [notifs, setNotifs] = useState({
    emailEnrollment: true,
    emailCourseUpdate: true,
    emailNewsletter: false,
    emailReviews: true,
    browserPush: false,
  });

  // Danger zone
  const [confirmText, setConfirmText] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  const setPw = (k) => (e) => setPwForm(p => ({ ...p, [k]: e.target.value }));

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setPwLoading(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmText !== 'DELETE') return;
    setDeleteLoading(true);
    try {
      await api.delete('/profile/delete');
      toast.success('Account deleted');
      logout();
    } catch {
      toast.error('Failed to delete account. Contact support.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const EyeIcon = ({ show }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {show
        ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
        : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
      }
    </svg>
  );

  const pwStrength = () => {
    const p = pwForm.newPassword;
    if (!p) return null;
    if (p.length < 6) return { label: 'Weak', color: '#ef4444', pct: 25 };
    if (p.length < 8) return { label: 'Fair', color: '#f59e0b', pct: 50 };
    if (/[A-Z]/.test(p) && /[0-9]/.test(p) && /[^a-zA-Z0-9]/.test(p)) return { label: 'Strong', color: '#10b981', pct: 100 };
    return { label: 'Good', color: '#06b6d4', pct: 75 };
  };
  const strength = pwStrength();

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>
      <div style={{ marginBottom: 28 }}>
        <p style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
          Account
        </p>
        <h1 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
          Settings
        </h1>
      </div>

      {/* Change Password */}
      <SectionCard title="Change Password" subtitle="Use a strong password you don't use anywhere else.">
        <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 440 }}>
          {[
            ['currentPassword', 'Current Password', 'current'],
            ['newPassword', 'New Password', 'new'],
            ['confirmPassword', 'Confirm New Password', 'confirm'],
          ].map(([key, label, showKey]) => (
            <div key={key}>
              <Label>{label}</Label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw[showKey] ? 'text' : 'password'}
                  value={pwForm[key]}
                  onChange={setPw(key)}
                  required
                  style={{ ...inputStyle, paddingRight: 44 }}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
                <button type="button" onClick={() => setShowPw(p => ({ ...p, [showKey]: !p[showKey] }))}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                    display: 'flex', alignItems: 'center',
                  }}>
                  <EyeIcon show={showPw[showKey]} />
                </button>
              </div>
              {key === 'newPassword' && strength && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ height: 4, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ width: `${strength.pct}%`, height: '100%', background: strength.color, borderRadius: 99, transition: 'all 0.3s' }} />
                  </div>
                  <p style={{ fontSize: '0.7rem', color: strength.color, fontFamily: 'Sora,sans-serif', fontWeight: 600, marginTop: 4 }}>{strength.label}</p>
                </div>
              )}
            </div>
          ))}
          <div>
            <button type="submit" disabled={pwLoading} className="btn-accent"
              style={{ padding: '11px 24px', border: 'none', cursor: pwLoading ? 'not-allowed' : 'pointer', fontSize: '0.875rem', opacity: pwLoading ? 0.7 : 1 }}>
              {pwLoading ? 'Changing--¦' : 'Change Password'}
            </button>
          </div>
        </form>
      </SectionCard>

      {/* Notification preferences */}
      <SectionCard title="Email Notifications" subtitle="Choose which emails you'd like to receive from Zynova.">
        <Toggle checked={notifs.emailEnrollment} onChange={v => setNotifs(p => ({ ...p, emailEnrollment: v }))}
          label="Enrollment confirmations" description="Receive an email when you enroll in or purchase a course." />
        <Toggle checked={notifs.emailCourseUpdate} onChange={v => setNotifs(p => ({ ...p, emailCourseUpdate: v }))}
          label="Course updates" description="Get notified when an instructor updates a course you're enrolled in." />
        <Toggle checked={notifs.emailReviews} onChange={v => setNotifs(p => ({ ...p, emailReviews: v }))}
          label="Review replies" description="Get notified when someone replies to your review." />
        <Toggle checked={notifs.emailNewsletter} onChange={v => setNotifs(p => ({ ...p, emailNewsletter: v }))}
          label="Newsletter & promotions" description="New courses, discounts, and platform news." />
        <button onClick={() => toast.success('Notification preferences saved')}
          style={{
            marginTop: 8, padding: '10px 22px', borderRadius: 10, border: '1px solid var(--border)',
            background: 'var(--bg-raised)', color: 'var(--text-secondary)', cursor: 'pointer',
            fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.85rem',
          }}>Save Preferences</button>
      </SectionCard>

      {/* Account info (read-only) */}
      <SectionCard title="Account Info" subtitle="Your current account details. To change your name or photo, visit Profile.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, maxWidth: 560 }}>
          {[
            ['First Name', user?.firstName || '---'],
            ['Last Name', user?.lastName || '---'],
            ['Email', user?.email || '---'],
            ['Account Type', user?.accountType || '---'],
          ].map(([label, value]) => (
            <div key={label}>
              <Label>{label}</Label>
              <div style={{ ...inputStyle, color: 'var(--text-muted)', cursor: 'not-allowed', opacity: 0.7 }}>{value}</div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Danger zone */}
      <div style={{ border: '1px solid rgba(239,68,68,0.3)', borderRadius: 16, padding: 28, background: 'rgba(239,68,68,0.04)' }}>
        <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '1rem', color: '#f87171', marginBottom: 4 }}>Danger Zone</h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif', marginBottom: 20 }}>
          Permanently delete your account. This cannot be undone --- all your data, enrollments and progress will be removed.
        </p>
        <div style={{ maxWidth: 400 }}>
          <Label>Type <strong>DELETE</strong> to confirm</Label>
          <input value={confirmText} onChange={e => setConfirmText(e.target.value)}
            placeholder="DELETE"
            style={{ ...inputStyle, borderColor: confirmText === 'DELETE' ? '#ef4444' : 'var(--border)', marginBottom: 14 }} />
          <button onClick={handleDeleteAccount}
            disabled={confirmText !== 'DELETE' || deleteLoading}
            style={{
              padding: '10px 22px', borderRadius: 10, border: 'none', cursor: confirmText !== 'DELETE' ? 'not-allowed' : 'pointer',
              background: confirmText === 'DELETE' ? '#ef4444' : 'var(--bg-raised)',
              color: confirmText === 'DELETE' ? 'white' : 'var(--text-muted)',
              fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.875rem',
              transition: 'all 0.2s', opacity: deleteLoading ? 0.6 : 1,
            }}>
            {deleteLoading ? 'Deleting--¦' : 'Delete My Account'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
