import React, { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import profileService from '../services/profileService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]                       = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // `initializing` is true while we are checking the stored token on first load.
  // ProtectedRoute must wait for this to be false before making a redirect decision.
  const [initializing, setInitializing]       = useState(true);
  const [loading, setLoading]                 = useState(false);

  // ── Logout ──────────────────────────────────────────────────
  // Defined early with useCallback so the event listener below can reference it
  // without creating a stale closure.
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // ── On app load: restore session from stored token ─────────
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const userData = await authService.getCurrentUser();
          setUser(userData);
          setIsAuthenticated(true);
        }
      } catch (error) {
        // Token invalid / expired — clear it silently
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setInitializing(false); // auth check done; routes can now render
      }
    };
    checkAuth();
  }, []);

  // ── Listen for 401 events fired by api.js ──────────────────
  // FIX #9: api.js fires 'auth:unauthorized' instead of doing window.location.href.
  // We respond here inside React so we can use the logout() state setter and let
  // React Router handle the navigation cleanly (ProtectedRoute will redirect).
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
      // Navigate without a hard browser redirect — ProtectedRoute will redirect
      // to /login once isAuthenticated becomes false.
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [logout]);

  // ── Login ───────────────────────────────────────────────────
  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await authService.login({ email, password });
      localStorage.setItem('token', response.token);
      setUser(response.user);
      setIsAuthenticated(true);
      return response;
    } finally {
      setLoading(false);
    }
  };

  // ── Signup ──────────────────────────────────────────────────
  const signup = async (userData) => {
    setLoading(true);
    try {
      const response = await authService.signup(userData);
      if (response.token) {
        localStorage.setItem('token', response.token);
        setUser(response.user);
        setIsAuthenticated(true);
      }
      return response;
    } finally {
      setLoading(false);
    }
  };

  // ── Update profile ──────────────────────────────────────────
  const updateProfile = async (userData) => {
    const response = await profileService.updateProfile(userData);
    setUser(response.user);
    return response;
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      initializing,   // exposed so ProtectedRoute can gate on it
      loading,
      login,
      signup,
      logout,
      updateProfile,
      setUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
