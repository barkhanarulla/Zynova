import React from 'react';
import { Link } from 'react-router-dom';

const StarIcon = ({ filled }) => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill={filled ? '#fbbf24' : 'none'} stroke={filled ? '#fbbf24' : '#94a3b8'} strokeWidth="1.5">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const CourseCard = ({ course }) => {
  const rating = course.rating || 0;

  return (
    <div
      className="card"
      style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', height: 180, overflow: 'hidden', background: 'var(--bg-raised)' }}>
        <img
          src={course.thumbnail || `https://picsum.photos/seed/${course._id || 'course'}/400/300`}
          alt={course.title}
          style={{
            width: '100%', height: '100%', objectFit: 'cover',
            transition: 'transform 0.4s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        />

        {/* Badges */}
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
          {course.price === 0 && (
            <span style={{
              background: '#10b981', color: 'white',
              fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.7rem',
              padding: '3px 10px', borderRadius: 99, letterSpacing: '0.04em',
            }}>
              FREE
            </span>
          )}
          {course.category && (
            <span style={{
              background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)',
              color: 'white', fontFamily: 'Sora, sans-serif', fontWeight: 600,
              fontSize: '0.68rem', padding: '3px 10px', borderRadius: 99,
            }}>
              {course.category}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>

        {/* Title */}
        <h3
          className="line-clamp-2"
          style={{
            fontFamily: 'Sora, sans-serif', fontWeight: 700,
            fontSize: '0.975rem', color: 'var(--text-primary)',
            lineHeight: 1.4,
          }}
        >
          {course.title}
        </h3>

        {/* Instructor */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 22, height: 22, borderRadius: '50%',
            background: 'linear-gradient(135deg, #0e7490, #06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: '0.6rem', fontWeight: 700, flexShrink: 0,
          }}>
            {course.instructor?.name?.charAt(0)?.toUpperCase() || 'I'}
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif' }}>
            {course.instructor?.name || 'ZYNOVA Instructor'}
          </p>
        </div>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ display: 'flex', gap: 2 }}>
            {[...Array(5)].map((_, i) => (
              <StarIcon key={i} filled={i < Math.floor(rating)} />
            ))}
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24', fontFamily: 'Sora, sans-serif' }}>
            {rating > 0 ? rating.toFixed(1) : '—'}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif' }}>
            ({course.reviews || 0} reviews)
          </span>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Price + CTA */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          paddingTop: 12, borderTop: '1px solid var(--border)', marginTop: 4,
        }}>
          <div>
            {course.price === 0 ? (
              <span style={{
                fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.1rem',
                color: '#10b981',
              }}>Free</span>
            ) : (
              <span style={{
                fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.1rem',
                color: 'var(--text-primary)',
              }}>
                ${course.price}
              </span>
            )}
          </div>
          <Link
            to={`/course/${course._id}`}
            className="btn-accent"
            style={{
              padding: '8px 18px', fontSize: '0.8rem',
              textDecoration: 'none', display: 'inline-block',
            }}
          >
            View Course
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
