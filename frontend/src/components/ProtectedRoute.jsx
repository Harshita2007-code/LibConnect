import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';

export function getHomePathForRole(role) {
  if (role === 'librarian') return '/librarian/overview';
  if (role === 'faculty') return '/faculty/overview';
  return '/student/overview';
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser, authLoading } = useLibrary();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#ECE8DF] dark:bg-[#0B1612] flex items-center justify-center p-6">
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-2xl p-6 text-center shadow-sm max-w-sm w-full">
          <div className="w-8 h-8 border-2 border-[#2B5B43] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="font-serif text-lg text-[#1B3B2B] dark:text-white">
            Verifying Library Session…
          </p>
          <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] mt-1">
            Connecting securely to LibConnect
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getHomePathForRole(currentUser.role)} replace />;
  }

  return children;
}
