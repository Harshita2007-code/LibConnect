import { useLocation } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';

/**
 * Returns the URL prefix of the workspace the user is currently in
 * ('/student', '/faculty' or '/librarian') so shared pages link inside
 * their own role area instead of hardcoding '/student'.
 * The URL decides first (the router already guards it with ProtectedRoute);
 * the signed-in role is only a fallback.
 */
export function getBasePathForRole(role) {
  if (role === 'librarian') return '/librarian';
  if (role === 'faculty') return '/faculty';
  return '/student';
}

export default function useBasePath() {
  const { pathname } = useLocation();
  const { currentUser } = useLibrary();
  const match = pathname.match(/^\/(student|faculty|librarian)(\/|$)/);
  if (match) return `/${match[1]}`;
  return getBasePathForRole(currentUser?.role);
}
