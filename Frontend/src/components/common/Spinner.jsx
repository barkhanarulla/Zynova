// src/components/common/Spinner.jsx
// FIXED: Uses CSS variables for theming so it works in both dark and light modes.
// Added fullPage prop to optionally avoid taking over the whole screen.

import React from 'react';

const Spinner = ({ size = 'lg', text = 'Loading...', fullPage = true }) => {
  const sizes = {
    sm: { ring: 24, strokeWidth: 3 },
    md: { ring: 40, strokeWidth: 3.5 },
    lg: { ring: 56, strokeWidth: 4 },
  };
  const s = sizes[size] || sizes.lg;
  const r = (s.ring - s.strokeWidth * 2) / 2;
  const circ = 2 * Math.PI * r;

  const inner = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <svg
        width={s.ring} height={s.ring}
        viewBox={`0 0 ${s.ring} ${s.ring}`}
        style={{ animation: 'spin 0.9s linear infinite' }}
      >
        <circle
          cx={s.ring / 2} cy={s.ring / 2} r={r}
          fill="none" stroke="var(--border)" strokeWidth={s.strokeWidth}
        />
        <circle
          cx={s.ring / 2} cy={s.ring / 2} r={r}
          fill="none" stroke="var(--accent)" strokeWidth={s.strokeWidth}
          strokeDasharray={`${circ * 0.3} ${circ * 0.7}`}
          strokeLinecap="round"
        />
      </svg>
      {text && (
        <p style={{
          fontFamily: 'Nunito, sans-serif', fontSize: '0.875rem',
          color: 'var(--text-muted)', fontWeight: 500,
        }}>
          {text}
        </p>
      )}
    </div>
  );

  if (!fullPage) return inner;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '60vh', width: '100%',
    }}>
      {inner}
    </div>
  );
};

export default Spinner;
