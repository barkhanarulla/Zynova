// src/hooks/useAuth.js
// FIX: Original only had default export.
// Sidebar.jsx imports as { useAuth } (named) while all other files import as default.
// Added named export to fix the crash without needing to change every import site.

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { useAuth };          // ← named export  (fixes Sidebar crash)
export default useAuth;      // ← default export (existing files unchanged)
