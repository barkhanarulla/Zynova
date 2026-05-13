import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import courseService from '../../services/courseService';
import api from '../../services/api';
import { useToast } from '../../components/common/Toast';

const Label = ({ children, required }) => (
  <label style={{
    display: 'block', fontFamily: 'Sora, sans-serif', fontWeight: 600,
    fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8,
    letterSpacing: '0.02em',
  }}>
    {children} {required && <span style={{ color: '#f87171' }}>*</span>}
  </label>
);

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 10,
  border: '1px solid var(--border)', background: 'var(--bg-raised)',
  color: 'var(--text-primary)', fontFamily: 'Nunito, sans-serif', fontSize: '0.9rem',
  outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
};

const CreateCoursePage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [step, setStep] = useState(1); // 2-step form
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    courseName: '',
    courseDescription: '',
    whatYouWillLearn: '',
    categoryId: '',
    price: '',
    tag: '',
    instructions: '',
  });

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleThumbnail = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB'); return; }
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const validateStep1 = () => {
    if (!form.courseName.trim()) { setError('Course title is required'); return false; }
    if (!form.courseDescription.trim()) { setError('Description is required'); return false; }
    if (!form.whatYouWillLearn.trim()) { setError('Please fill in what students will learn'); return false; }
    setError(''); return true;
  };

  const validateStep2 = () => {
    if (!form.categoryId) { setError('Please select a category'); return false; }
    if (form.price === '' || Number(form.price) < 0) { setError('Please enter a valid price (0 for free)'); return false; }
    setError(''); return true;
  };

  const handleSubmit = async () => {
    if (!validateStep2()) return;
    setLoading(true);
    try {
      const data = new FormData();
      data.append('courseName', form.courseName);
      data.append('courseDescription', form.courseDescription);
      data.append('whatYouWillLearn', form.whatYouWillLearn);
      data.append('categoryId', form.categoryId);
      data.append('price', form.price || 0);
      data.append('tag', JSON.stringify(form.tag.split(',').map(t => t.trim()).filter(Boolean)));
      data.append('instructions', JSON.stringify(form.instructions.split('\n').map(i => i.trim()).filter(Boolean)));
      if (thumbnailFile) data.append('thumbnail', thumbnailFile);

      await courseService.createCourse(data);
      toast.success('Course created successfully!');
      navigate('/dashboard/my-courses');
    } catch (err) {
      setError(err.message || 'Failed to create course. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const fieldFocus = (e) => { e.target.style.borderColor = 'var(--accent)'; };
  const fieldBlur = (e) => { e.target.style.borderColor = 'var(--border)'; };

  return (
    <div style={{ padding: '28px 32px', background: 'var(--bg-base)', minHeight: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <p style={{ fontFamily: 'Sora, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
          Instructor Panel
        </p>
        <h1 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
          Create New Course
        </h1>
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32, maxWidth: 480 }}>
        {[['1', 'Course Info'], ['2', 'Details & Publish']].map(([num, label], i) => (
          <React.Fragment key={num}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '0.85rem',
                background: step > i ? 'var(--accent)' : step === i + 1 ? 'var(--accent)' : 'var(--bg-raised)',
                color: step >= i + 1 ? 'white' : 'var(--text-muted)',
                border: step >= i + 1 ? 'none' : '2px solid var(--border)',
              }}>{step > i + 1 ? '-ú-' : num}</div>
              <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.82rem', color: step === i + 1 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {label}
              </span>
            </div>
            {i < 1 && <div style={{ flex: 1, height: 2, background: step > 1 ? 'var(--accent)' : 'var(--border)', margin: '0 12px', transition: 'background 0.3s' }} />}
          </React.Fragment>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div style={{
          padding: '12px 16px', borderRadius: 10, marginBottom: 20,
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
          color: '#f87171', fontFamily: 'Nunito, sans-serif', fontSize: '0.875rem',
        }}>{error}</div>
      )}

      <div className="card" style={{ padding: 32, maxWidth: 720 }}>

        {/* ------ STEP 1 --------------------------------------------------------------------------------------------------------------------- */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <Label required>Course Title</Label>
              <input style={inputStyle} value={form.courseName} onChange={set('courseName')}
                onFocus={fieldFocus} onBlur={fieldBlur}
                placeholder="e.g., Complete React Development Bootcamp" />
            </div>

            <div>
              <Label required>Short Description</Label>
              <textarea style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }}
                value={form.courseDescription} onChange={set('courseDescription')}
                onFocus={fieldFocus} onBlur={fieldBlur}
                placeholder="Describe your course in 2---3 sentences--¶" />
            </div>

            <div>
              <Label required>What Students Will Learn</Label>
              <textarea style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }}
                value={form.whatYouWillLearn} onChange={set('whatYouWillLearn')}
                onFocus={fieldFocus} onBlur={fieldBlur}
                placeholder="Describe the key skills and outcomes students will achieve--¶" />
            </div>

            <div>
              <Label>Course Thumbnail</Label>
              <div style={{
                border: '2px dashed var(--border)', borderRadius: 12,
                padding: thumbnailPreview ? 0 : '32px 24px',
                textAlign: 'center', cursor: 'pointer', overflow: 'hidden',
                transition: 'border-color 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                {thumbnailPreview ? (
                  <div style={{ position: 'relative' }}>
                    <img src={thumbnailPreview} alt="preview"
                      style={{ width: '100%', height: 200, objectFit: 'cover' }} />
                    <button onClick={() => { setThumbnailFile(null); setThumbnailPreview(''); }}
                      style={{
                        position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.7)',
                        color: 'white', border: 'none', borderRadius: 6, padding: '4px 10px',
                        cursor: 'pointer', fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.72rem',
                      }}>Remove</button>
                  </div>
                ) : (
                  <>
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" style={{ marginBottom: 10 }}>
                      <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" />
                    </svg>
                    <p style={{ fontFamily: 'Nunito, sans-serif', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 8 }}>
                      Click to upload or drag and drop
                    </p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>PNG, JPG up to 5MB</p>
                  </>
                )}
                <input type="file" accept="image/*" onChange={handleThumbnail}
                  style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                  id="thumb-upload" />
              </div>
              {!thumbnailPreview && (
                <label htmlFor="thumb-upload" style={{
                  display: 'inline-block', marginTop: 10, padding: '8px 16px', borderRadius: 8,
                  background: 'var(--bg-raised)', border: '1px solid var(--border)', cursor: 'pointer',
                  fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.78rem', color: 'var(--text-secondary)',
                }}>Choose File</label>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
              <button onClick={() => { if (validateStep1()) setStep(2); }} className="btn-accent"
                style={{ padding: '12px 28px', border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}>
                Next: Details -Üí
              </button>
            </div>
          </div>
        )}

        {/* ------ STEP 2 --------------------------------------------------------------------------------------------------------------------- */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <Label required>Category</Label>
                <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.categoryId} onChange={set('categoryId')}
                  onFocus={fieldFocus} onBlur={fieldBlur}>
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                  {categories.length === 0 && (
                    <>
                      <option value="web">Web Development</option>
                      <option value="ds">Data Science</option>
                      <option value="design">Design</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <Label required>Price (-Çπ)</Label>
                <input style={inputStyle} type="number" min="0" value={form.price} onChange={set('price')}
                  onFocus={fieldFocus} onBlur={fieldBlur} placeholder="0 for free" />
              </div>
            </div>

            <div>
              <Label>Tags <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(comma-separated)</span></Label>
              <input style={inputStyle} value={form.tag} onChange={set('tag')}
                onFocus={fieldFocus} onBlur={fieldBlur}
                placeholder="React, JavaScript, Web Development" />
            </div>

            <div>
              <Label>Requirements / Instructions <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(one per line)</span></Label>
              <textarea style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }}
                value={form.instructions} onChange={set('instructions')}
                onFocus={fieldFocus} onBlur={fieldBlur}
                placeholder={'Basic JavaScript knowledge\nNode.js installed\nA code editor'} />
            </div>

            {/* Summary card */}
            <div style={{ background: 'var(--bg-raised)', borderRadius: 12, padding: '16px 18px', border: '1px solid var(--border)' }}>
              <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                Course Summary
              </p>
              <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                {form.courseName || '---'}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif' }}>
                {form.courseDescription?.slice(0, 100) || '---'}{form.courseDescription?.length > 100 ? '--¶' : ''}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12, paddingTop: 8 }}>
              <button onClick={() => { setError(''); setStep(1); }} style={{
                padding: '12px 24px', borderRadius: 10, border: '1px solid var(--border)',
                background: 'var(--bg-raised)', color: 'var(--text-secondary)',
                fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer',
              }}>-Üê Back</button>
              <button onClick={handleSubmit} disabled={loading} className="btn-accent"
                style={{ flex: 1, padding: '12px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '0.9rem', opacity: loading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {loading ? (
                  <><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg> Creating--¶</>
                ) : 'Create Course üö-'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateCoursePage;
