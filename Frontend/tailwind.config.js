/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        sora:   ['Sora', 'sans-serif'],
        nunito: ['Nunito', 'sans-serif'],
      },
      colors: {
        accent: {
          DEFAULT: '#06b6d4',
          light:   '#67e8f9',
          dim:     '#0e7490',
          glow:    'rgba(6, 182, 212, 0.25)',
        },
        surface: {
          light: '#ffffff',
          dark:  '#0d1b2e',
        },
        base: {
          light: '#f8fafc',
          dark:  '#060d1a',
        },
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        glow: '0 0 24px rgba(6, 182, 212, 0.25)',
        'glow-lg': '0 0 48px rgba(6, 182, 212, 0.35)',
      },
      animation: {
        'fade-up':    'fadeUp 0.6s ease forwards',
        'fade-in':    'fadeIn 0.5s ease forwards',
        'scale-in':   'scaleIn 0.4s ease forwards',
        'float':      'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.5s ease-in-out infinite',
        'spin-slow':  'spin-slow 20s linear infinite',
        'blob':       'blob 8s ease-in-out infinite',
        'shimmer':    'shimmer 2.5s linear infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(28px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '33%':      { transform: 'translateY(-18px) rotate(1.5deg)' },
          '66%':      { transform: 'translateY(-8px) rotate(-1deg)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 12px rgba(6, 182, 212, 0.25)' },
          '50%':      { boxShadow: '0 0 32px rgba(6, 182, 212, 0.45), 0 0 60px rgba(6, 182, 212, 0.2)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(360deg)' },
        },
        blob: {
          '0%, 100%': { borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%' },
          '50%':      { borderRadius: '30% 60% 70% 40% / 50% 60% 30% 60%' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
    },
  },
  plugins: [],
};
