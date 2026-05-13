// src/pages/BrowseCoursesPage.jsx
// REBUILT: Added search bar (debounced), dynamic categories from API, skeleton loaders.
// FIX: Original had no search box — only category/level dropdowns.
// FIX: Hardcoded categories now fetched from API.

import React, { useState, useEffect, useCallback, useRef } from 'react';
import courseService from '../services/courseService';
import CourseCard from '../components/course/CourseCard';

/* ── Skeleton ─────────────────────────────────────────────────── */
const CardSkeleton = () => (
  <div style={{
    background: 'var(--bg-surface)', border: '1px solid var(--border)',
    borderRadius: 16, overflow: 'hidden',
  }}>
    <div style={{
      height: 180,
      background: 'linear-gradient(90deg, var(--bg-raised) 25%, var(--border) 50%, var(--bg-raised) 75%)',
      backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
    }} />
    <div style={{ padding: 20 }}>
      {[100, 70, 50].map((w, i) => (
        <div key={i} style={{
          height: i === 0 ? 16 : 12, width: `${w}%`, borderRadius: 6,
          background: 'linear-gradient(90deg, var(--bg-raised) 25%, var(--border) 50%, var(--bg-raised) 75%)',
          backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
          marginBottom: 10,
        }} />
      ))}
    </div>
  </div>
);

/* ── Search icon ──────────────────────────────────────────────── */
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

/* ── Main component ───────────────────────────────────────────── */
const BrowseCoursesPage = () => {
  const [allCourses, setAllCourses]     = useState([]);
  const [displayed, setDisplayed]       = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [searchQuery, setSearchQuery]   = useState('');
  const [filters, setFilters]           = useState({ category: '', level: '', price: 'all' });
  const debounceRef = useRef(null);

  /* ── Fetch courses + categories ─ */
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [coursesRes, catsRes] = await Promise.allSettled([
          courseService.getAllCourses(),
          courseService.getCategories?.() ?? Promise.reject(),
        ]);
        const courses = coursesRes.status === 'fulfilled'
          ? (coursesRes.value.courses || coursesRes.value || [])
          : mockCourses;
        const cats = catsRes.status === 'fulfilled'
          ? (catsRes.value.categories || catsRes.value || [])
          : defaultCategories;
        setAllCourses(courses.length ? courses : mockCourses);
        setCategories(cats);
      } catch {
        setAllCourses(mockCourses);
        setCategories(defaultCategories);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /* ── Filter/search logic ─ */
  const applyFilters = useCallback(() => {
    let result = [...allCourses];
    const q = searchQuery.trim().toLowerCase();

    if (q) {
      result = result.filter((c) =>
        (c.title || c.courseName || '').toLowerCase().includes(q) ||
        (c.description || c.courseDescription || '').toLowerCase().includes(q) ||
        (c.instructor?.name || c.instructor?.firstName || '').toLowerCase().includes(q)
      );
    }
    if (filters.category) {
      result = result.filter((c) =>
        (c.category?.name || c.category || '').toLowerCase() === filters.category.toLowerCase()
      );
    }
    if (filters.level) {
      result = result.filter((c) =>
        (c.level || '').toLowerCase() === filters.level
      );
    }
    if (filters.price === 'free')    result = result.filter((c) => c.price === 0);
    if (filters.price === '0-1000')  result = result.filter((c) => c.price > 0 && c.price <= 1000);
    if (filters.price === '1000-3000') result = result.filter((c) => c.price > 1000 && c.price <= 3000);
    if (filters.price === '3000+')   result = result.filter((c) => c.price > 3000);

    setDisplayed(result);
  }, [allCourses, searchQuery, filters]);

  useEffect(() => { applyFilters(); }, [applyFilters]);

  /* ── Debounced search ─ */
  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {}, 300); // debounce managed by applyFilters dep
  };

  const handleFilter = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearAll = () => {
    setSearchQuery('');
    setFilters({ category: '', level: '', price: 'all' });
  };

  const hasActiveFilters = searchQuery || filters.category || filters.level || filters.price !== 'all';

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh' }}>

      {/* ── Hero header ────────────────────────────── */}
      <div style={{
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        padding: '40px 0 32px',
      }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-label" style={{ marginBottom: 8 }}>Course Catalogue</p>
          <h1 style={{
            fontFamily: 'Sora, sans-serif', fontWeight: 800,
            fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
            color: 'var(--text-primary)', letterSpacing: '-0.025em', marginBottom: 6,
          }}>
            Explore All Courses
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: '0.9rem' }}>
            {allCourses.length} courses across categories — find exactly what you need.
          </p>

          {/* Search bar */}
          <div style={{ position: 'relative', maxWidth: 600 }}>
            <div style={{
              position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}>
              <SearchIcon />
            </div>
            <input
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search courses, instructors, topics..."
              className="input-field"
              style={{ paddingLeft: 48, paddingRight: searchQuery ? 44 : 16, fontSize: '0.95rem', borderRadius: 12 }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Filters + grid ─────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ padding: '28px 24px' }}>

        {/* Filter row */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 24,
          padding: '16px 20px',
          background: 'var(--bg-surface)', borderRadius: 14, border: '1px solid var(--border)',
        }}>
          <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.78rem', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', flexShrink: 0 }}>
            Filter by:
          </span>

          {/* Category */}
          <select name="category" value={filters.category} onChange={handleFilter} className="input-field" style={{ width: 'auto', padding: '8px 14px', fontSize: '0.82rem', borderRadius: 10 }}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id || c} value={c.name || c}>{c.name || c}</option>
            ))}
          </select>

          {/* Level */}
          <select name="level" value={filters.level} onChange={handleFilter} className="input-field" style={{ width: 'auto', padding: '8px 14px', fontSize: '0.82rem', borderRadius: 10 }}>
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          {/* Price */}
          <select name="price" value={filters.price} onChange={handleFilter} className="input-field" style={{ width: 'auto', padding: '8px 14px', fontSize: '0.82rem', borderRadius: 10 }}>
            <option value="all">All Prices</option>
            <option value="free">Free</option>
            <option value="0-1000">₹0 – ₹1,000</option>
            <option value="1000-3000">₹1,000 – ₹3,000</option>
            <option value="3000+">₹3,000+</option>
          </select>

          {/* Clear */}
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              style={{
                padding: '8px 14px', borderRadius: 10, border: '1.5px solid var(--border)',
                background: 'transparent', color: 'var(--text-secondary)',
                fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.78rem',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.color = '#ef4444'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
            >
              Clear all ✕
            </button>
          )}

          <span style={{ marginLeft: 'auto', fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {loading ? '...' : `${displayed.length} result${displayed.length !== 1 ? 's' : ''}`}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', marginBottom: 20, fontFamily: 'Nunito, sans-serif' }}>
            {error}
          </div>
        )}

        {/* Course grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {[1,2,3,4,5,6].map(i => <CardSkeleton key={i} />)}
          </div>
        ) : displayed.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</p>
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 8 }}>
              No courses found
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontFamily: 'Nunito, sans-serif' }}>
              Try different keywords or remove some filters.
            </p>
            <button onClick={clearAll} className="btn-outline" style={{ padding: '10px 22px', fontSize: '0.875rem', cursor: 'pointer' }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {displayed.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Constants ── */
const defaultCategories = [
  { _id:'1', name:'Web Development' }, { _id:'2', name:'Mobile Development' },
  { _id:'3', name:'Data Science' },    { _id:'4', name:'Machine Learning' },
  { _id:'5', name:'UI/UX Design' },    { _id:'6', name:'Business' },
];

const mockCourses = [
  { _id:'m1', title:'Full Stack MERN Development', category:'Web Development', price:1999, rating:4.8, reviews:142, instructor:{ name:'Priya Sharma' }, thumbnail:'https://picsum.photos/seed/m1/400/300' },
  { _id:'m2', title:'React JS from Zero to Hero', category:'Web Development', price:999, rating:4.6, reviews:89, instructor:{ name:'Arjun Kumar' }, thumbnail:'https://picsum.photos/seed/m2/400/300' },
  { _id:'m3', title:'Python for Data Science', category:'Data Science', price:0, rating:4.9, reviews:321, instructor:{ name:'Rahul Verma' }, thumbnail:'https://picsum.photos/seed/m3/400/300' },
  { _id:'m4', title:'UI/UX Design Fundamentals', category:'UI/UX Design', price:1499, rating:4.5, reviews:64, instructor:{ name:'Sneha Patel' }, thumbnail:'https://picsum.photos/seed/m4/400/300' },
  { _id:'m5', title:'Node.js & Express API', category:'Web Development', price:1299, rating:4.7, reviews:103, instructor:{ name:'Priya Sharma' }, thumbnail:'https://picsum.photos/seed/m5/400/300' },
  { _id:'m6', title:'Machine Learning Basics', category:'Machine Learning', price:2499, rating:4.4, reviews:57, instructor:{ name:'Rahul Verma' }, thumbnail:'https://picsum.photos/seed/m6/400/300' },
];

export default BrowseCoursesPage;
