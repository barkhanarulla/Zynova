import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Spinner from '../common/Spinner';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, initializing } = useAuth();

  // Wait for the token-check on app start to finish.
  // Without this guard, a page refresh always bounces to /login
  // because isAuthenticated starts as false before the async check completes.
  if (initializing) {
    return <Spinner />;
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
