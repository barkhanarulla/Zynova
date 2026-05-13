import React from 'react';

const Button = ({
  children,
  onClick,
  className = '',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  ...props
}) => {
  const sizeStyles = {
    sm: { padding: '7px 16px', fontSize: '0.8rem' },
    md: { padding: '10px 22px', fontSize: '0.875rem' },
    lg: { padding: '13px 30px', fontSize: '0.95rem' },
  };

  const variantClass = {
    primary:   'btn-accent',
    secondary: 'btn-outline',
    danger:    '',
    success:   '',
  }[variant] || 'btn-accent';

  const dangerStyles = variant === 'danger' ? {
    background: 'rgba(239,68,68,0.1)',
    border: '1.5px solid rgba(239,68,68,0.3)',
    color: '#f87171',
    borderRadius: 12,
    fontFamily: 'Sora, sans-serif',
    fontWeight: 600,
    transition: 'all 0.2s ease',
  } : {};

  const successStyles = variant === 'success' ? {
    background: 'rgba(16,185,129,0.1)',
    border: '1.5px solid rgba(16,185,129,0.3)',
    color: '#34d399',
    borderRadius: 12,
    fontFamily: 'Sora, sans-serif',
    fontWeight: 600,
    transition: 'all 0.2s ease',
  } : {};

  return (
    <button
      className={`${variantClass} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...sizeStyles[size],
        cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        border: 'none',
        ...dangerStyles,
        ...successStyles,
      }}
      {...props}
    >
      {loading ? (
        <>
          <svg
            width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5"
            style={{ animation: 'spin 0.8s linear infinite' }}
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
          </svg>
          Loading…
        </>
      ) : children}
    </button>
  );
};

export default Button;
