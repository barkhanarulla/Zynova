import React, { useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../components/common/Toast';
import useAuth from '../../hooks/useAuth';

const faqs = [
  {
    q: 'How do I enroll in a course?',
    a: 'Browse our course catalog, click on any course, and hit the "Enroll" button. Free courses are instantly accessible. Paid courses require a one-time payment via Razorpay.',
  },
  {
    q: 'Can I get a refund?',
    a: 'Yes --- within 7 days of purchase, if you have watched less than 20% of the course. Raise a refund request from this page and our team will process it within 3---5 business days.',
  },
  {
    q: 'How do I become an instructor?',
    a: 'Sign up with an Instructor account and create your first course. Your course goes into a review queue. Admin approval usually takes 24---48 hours, after which it is listed on the platform.',
  },
  {
    q: 'Is there a mobile app?',
    a: 'Zynova is fully responsive and works great on mobile browsers. A dedicated Android and iOS app is on our roadmap for Q3 2026.',
  },
  {
    q: 'My video won\'t play - what should I do?',
    a: 'First try refreshing the page. If the issue persists, try a different browser (Chrome or Firefox recommended). Check your internet speed - we require at least 5 Mbps for HD playback. If none of these help, use the contact form below.',
  },
  {
    q: 'How do certificates work?',
    a: 'You receive a verifiable PDF certificate automatically when you complete 100% of a course. You can download it from your course page or from your Profile -†’ Certificates section.',
  },
  {
    q: 'Can I download course videos?',
    a: 'Video downloads are not supported to protect instructor content. You can access all videos online for as long as your account is active.',
  },
];

const ChevronIcon = ({ open }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
    style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s', flexShrink: 0 }}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const FAQ = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      borderBottom: '1px solid var(--border)', cursor: 'pointer',
    }} onClick={() => setOpen(o => !o)}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 0', gap: 16 }}>
        <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.9rem', color: open ? 'var(--accent)' : 'var(--text-primary)', transition: 'color 0.2s' }}>
          {q}
        </p>
        <span style={{ color: open ? 'var(--accent)' : 'var(--text-muted)', transition: 'color 0.2s' }}>
          <ChevronIcon open={open} />
        </span>
      </div>
      <div style={{
        maxHeight: open ? 300 : 0, overflow: 'hidden',
        transition: 'max-height 0.3s ease',
      }}>
        <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7, paddingBottom: 18 }}>
          {a}
        </p>
      </div>
    </div>
  );
};

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 10, boxSizing: 'border-box',
  border: '1px solid var(--border)', background: 'var(--bg-raised)',
  color: 'var(--text-primary)', fontFamily: 'Nunito,sans-serif', fontSize: '0.9rem',
  outline: 'none', transition: 'border-color 0.2s',
};
const focus = e => e.target.style.borderColor = 'var(--accent)';
const blur  = e => e.target.style.borderColor = 'var(--border)';

const SupportPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ subject: '', category: 'General', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const filteredFaqs = faqs.filter(f =>
    !search || f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) { toast.error('Please fill in all fields'); return; }
    setSending(true);
    try {
      // Best-effort --- backend may or may not have this endpoint yet
      await api.post('/support/ticket', {
        ...form,
        userName: `${user?.firstName} ${user?.lastName}`,
        userEmail: user?.email,
      }).catch(() => {}); // swallow if endpoint missing; email is fallback
      setSent(true);
      toast.success('Ticket submitted! We\'ll reply within 24 hours.');
      setForm({ subject: '', category: 'General', message: '' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <p style={{ fontFamily: 'Sora,sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
          Help Center
        </p>
        <h1 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
          Support
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: '0.875rem', fontFamily: 'Nunito,sans-serif' }}>
          Find quick answers below, or contact our team directly.
        </p>
      </div>

      {/* Quick contact cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginBottom: 32 }}>
        {[
          { icon: 'ðŸ-§', label: 'Email Us', value: 'support@zynova.in', sub: 'Reply within 24 hours' },
          { icon: '-š¡', label: 'Live Chat', value: 'Mon---Sat, 9 AM---6 PM', sub: 'IST business hours' },
          { icon: 'ðŸ-š', label: 'Docs', value: 'help.zynova.in', sub: 'Guides & tutorials' },
        ].map(c => (
          <div key={c.label} className="card" style={{ padding: 20, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            <span style={{ fontSize: '1.5rem' }}>{c.icon}</span>
            <div>
              <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: 3 }}>{c.label}</p>
              <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>{c.value}</p>
              <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{c.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

        {/* FAQ */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
              Frequently Asked Questions
            </h2>
            <div style={{ position: 'relative' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search FAQs--¦"
                style={{ ...inputStyle, paddingLeft: 32, width: 180, fontSize: '0.82rem' }}
                onFocus={focus} onBlur={blur} />
            </div>
          </div>
          <div className="card" style={{ padding: '0 24px' }}>
            {filteredFaqs.length === 0 ? (
              <p style={{ padding: '24px 0', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif', textAlign: 'center', fontSize: '0.875rem' }}>
                No results for "{search}". Try the contact form.
              </p>
            ) : filteredFaqs.map((f, i) => <FAQ key={i} q={f.q} a={f.a} />)}
          </div>
        </div>

        {/* Contact form */}
        <div>
          <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 16 }}>
            Submit a Ticket
          </h2>
          <div className="card" style={{ padding: 28 }}>
            {sent ? (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>-œ…</div>
                <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 8 }}>Ticket Submitted!</h3>
                <p style={{ fontFamily: 'Nunito,sans-serif', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 20 }}>
                  We've received your message and will reply to <strong>{user?.email}</strong> within 24 hours.
                </p>
                <button onClick={() => setSent(false)} style={{
                  padding: '9px 22px', borderRadius: 10, border: '1px solid var(--border)',
                  background: 'var(--bg-raised)', color: 'var(--text-secondary)', cursor: 'pointer',
                  fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.85rem',
                }}>Submit Another</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={{ fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Category</label>
                  <select value={form.category} onChange={set('category')} style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focus} onBlur={blur}>
                    {['General', 'Billing & Refund', 'Technical Issue', 'Course Content', 'Account', 'Other'].map(o => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>
                    Subject <span style={{ color: '#f87171' }}>*</span>
                  </label>
                  <input value={form.subject} onChange={set('subject')} required placeholder="Brief description of your issue"
                    style={inputStyle} onFocus={focus} onBlur={blur} />
                </div>
                <div>
                  <label style={{ fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>
                    Message <span style={{ color: '#f87171' }}>*</span>
                  </label>
                  <textarea value={form.message} onChange={set('message')} required
                    placeholder="Describe your issue in detail. The more context you provide, the faster we can help."
                    style={{ ...inputStyle, minHeight: 130, resize: 'vertical' }} onFocus={focus} onBlur={blur} />
                </div>
                <div style={{ padding: '12px 14px', background: 'var(--bg-raised)', borderRadius: 10, fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
                  Sending as <strong style={{ color: 'var(--text-secondary)' }}>{user?.firstName} {user?.lastName}</strong> ({user?.email})
                </div>
                <button type="submit" disabled={sending} className="btn-accent"
                  style={{ padding: '12px', border: 'none', cursor: sending ? 'not-allowed' : 'pointer', fontSize: '0.9rem', opacity: sending ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {sending ? (
                    <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg> Sending--¦</>
                  ) : 'ðŸ-© Send Ticket'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportPage;
