import React, { useState, useRef } from 'react';
import useAuth from '../hooks/useAuth';
import profileService from '../services/profileService';
import { useToast } from '../components/common/Toast';

/* ── Helpers ─────────────────────────────────────────────────── */
const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 10, boxSizing: 'border-box',
  border: '1px solid var(--border)', background: 'var(--bg-raised)',
  color: 'var(--text-primary)', fontFamily: 'Nunito,sans-serif', fontSize: '0.9rem',
  outline: 'none', transition: 'border-color 0.2s',
};
const focus = e => e.target.style.borderColor = 'var(--accent)';
const blur  = e => e.target.style.borderColor = 'var(--border)';

const Label = ({ children }) => (
  <label style={{ display: 'block', fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
    {children}
  </label>
);

/* ═══════════════════════════════════════════════════════
   PROFILE VIEW
═══════════════════════════════════════════════════════ */
const ProfileView = ({ onEdit }) => {
  const { user } = useAuth();
  const displayName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User';
  const initials    = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'U';
  const role        = (user?.accountType || 'Student');

  const fields = [
    { label: 'First Name',    value: user?.firstName },
    { label: 'Last Name',     value: user?.lastName },
    { label: 'Email',         value: user?.email },
    { label: 'Phone',         value: user?.contactNumber || user?.phone },
    { label: 'Date of Birth', value: user?.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : undefined },
    { label: 'Gender',        value: user?.gender },
    { label: 'Account Type',  value: role },
  ].filter(f => f.value);

  return (
    <div>
      {/* Avatar + name hero */}
      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {user?.image ? (
              <img src={user.image} alt={displayName} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--accent)', boxShadow: '0 0 20px rgba(6,182,212,0.3)' }} />
            ) : (
              <div style={{
                width: 80, height: 80, borderRadius: '50%', flexShrink: 0,
                background: 'linear-gradient(135deg,#0e7490,#06b6d4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.8rem',
                border: '3px solid var(--accent)', boxShadow: '0 0 20px rgba(6,182,212,0.3)',
              }}>{initials}</div>
            )}
            <div>
              <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                {displayName}
              </h2>
              <span style={{
                fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.7rem',
                padding: '3px 12px', borderRadius: 99,
                background: 'rgba(6,182,212,0.12)', color: 'var(--accent)', border: '1px solid rgba(6,182,212,0.25)',
              }}>{role}</span>
            </div>
          </div>
          <button onClick={onEdit} className="btn-accent" style={{ padding: '10px 22px', border: 'none', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            Edit Profile
          </button>
        </div>
      </div>

      {/* Bio */}
      {user?.additionalDetails?.about && (
        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 10, letterSpacing: '0.05em', textTransform: 'uppercase' }}>About</h3>
          <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.75 }}>
            {user.additionalDetails.about}
          </p>
        </div>
      )}

      {/* Details grid */}
      <div className="card" style={{ padding: 28 }}>
        <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 20, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Account Details</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '6px 32px' }}>
          {fields.map(({ label, value }) => (
            <div key={label} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
              <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 5 }}>
                {label}
              </p>
              <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   PROFILE EDIT
═══════════════════════════════════════════════════════ */
const ProfileEdit = ({ onClose }) => {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);

  // Backend stores extra info in additionalDetails subdocument
  const [form, setForm] = useState({
    firstName:   user?.firstName || '',
    lastName:    user?.lastName  || '',
    contactNumber: user?.contactNumber || user?.phone || '',
    dateOfBirth: user?.additionalDetails?.dateOfBirth?.slice(0, 10) || '',
    gender:      user?.additionalDetails?.gender || user?.gender || '',
    about:       user?.additionalDetails?.about  || user?.bio || '',
  });
  const [avatarFile, setAvatarFile]       = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.image || '');
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState('');

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleAvatar = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB'); return; }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) { setError('First and last name are required'); return; }
    setLoading(true); setError('');
    try {
      // 1. Update profile text fields
      const textRes = await profileService.updateProfile({
        firstName:     form.firstName,
        lastName:      form.lastName,
        contactNumber: form.contactNumber,
        dateOfBirth:   form.dateOfBirth,
        gender:        form.gender,
        about:         form.about,
      });
      let updatedUser = textRes.updatedUserDetails || textRes.user || textRes;

      // 2. Upload avatar separately if changed
      if (avatarFile) {
        const fd = new FormData();
        fd.append('displayPicture', avatarFile);
        const picRes = await profileService.updateProfilePicture(fd);
        updatedUser = { ...updatedUser, image: picRes.image || picRes.data?.image || updatedUser.image };
      }

      setUser(updatedUser);
      toast.success('Profile updated!');
      setTimeout(onClose, 800);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const initials = `${form.firstName?.[0] || ''}${form.lastName?.[0] || ''}`.toUpperCase() || 'U';

  return (
    <div>
      <div className="card" style={{ padding: 28 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, paddingBottom: 20, borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)' }}>Edit Profile</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
          {avatarPreview ? (
            <img src={avatarPreview} alt="" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--accent)', boxShadow: '0 0 20px rgba(6,182,212,0.25)' }} />
          ) : (
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#0e7490,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.8rem', border: '3px solid var(--accent)' }}>
              {initials}
            </div>
          )}
          <div>
            <input type="file" accept="image/*" ref={fileRef} onChange={handleAvatar} style={{ display: 'none' }} id="avatar-upload" />
            <button onClick={() => fileRef.current.click()} style={{
              padding: '9px 18px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-raised)',
              color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.82rem', marginBottom: 6, display: 'block',
            }}>
              Change Photo
            </button>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>JPG, PNG — max 5 MB</p>
          </div>
        </div>

        {error && (
          <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 20, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontFamily: 'Nunito,sans-serif', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Name row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <Label>First Name *</Label>
              <input value={form.firstName} onChange={set('firstName')} required style={inputStyle} onFocus={focus} onBlur={blur} placeholder="First name" />
            </div>
            <div>
              <Label>Last Name *</Label>
              <input value={form.lastName} onChange={set('lastName')} required style={inputStyle} onFocus={focus} onBlur={blur} placeholder="Last name" />
            </div>
          </div>

          {/* Contact + DOB */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <Label>Phone Number</Label>
              <input value={form.contactNumber} onChange={set('contactNumber')} type="tel" style={inputStyle} onFocus={focus} onBlur={blur} placeholder="+91 XXXXX XXXXX" />
            </div>
            <div>
              <Label>Date of Birth</Label>
              <input value={form.dateOfBirth} onChange={set('dateOfBirth')} type="date" style={inputStyle} onFocus={focus} onBlur={blur} />
            </div>
          </div>

          {/* Gender */}
          <div>
            <Label>Gender</Label>
            <select value={form.gender} onChange={set('gender')} style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focus} onBlur={blur}>
              <option value="">Prefer not to say</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* About / Bio */}
          <div>
            <Label>About / Bio</Label>
            <textarea value={form.about} onChange={set('about')} rows={4} style={{ ...inputStyle, resize: 'vertical' }} onFocus={focus} onBlur={blur}
              placeholder="Tell others a bit about yourself…" />
          </div>

          {/* Email (read-only) */}
          <div>
            <Label>Email <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(cannot be changed)</span></Label>
            <input value={user?.email || ''} readOnly style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed' }} />
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 12, paddingTop: 8 }}>
            <button type="button" onClick={onClose} style={{
              flex: 1, padding: '12px', borderRadius: 10, border: '1px solid var(--border)',
              background: 'var(--bg-raised)', color: 'var(--text-secondary)',
              fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer',
            }}>Cancel</button>
            <button type="submit" disabled={loading} className="btn-accent" style={{
              flex: 2, padding: '12px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem', opacity: loading ? 0.7 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
              {loading
                ? <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Saving…</>
                : 'Save Changes'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   PROFILE PAGE
═══════════════════════════════════════════════════════ */
const ProfilePage = () => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: 'calc(100vh - 64px)', padding: '36px 24px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        {/* Page header */}
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
            Account
          </p>
          <h1 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
            {isEditing ? 'Edit Profile' : 'My Profile'}
          </h1>
        </div>

        {isEditing
          ? <ProfileEdit onClose={() => setIsEditing(false)} />
          : <ProfileView onEdit={() => setIsEditing(true)} />
        }
      </div>
    </div>
  );
};

export default ProfilePage;
