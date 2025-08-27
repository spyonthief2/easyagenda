import { useSession } from 'next-auth/react';

/**
 * Custom hook for authentication
 * @returns {Object} Authentication state and utilities
 */
export function useAuth() {
  const { data: session, status } = useSession();

  const user = session?.user;
  const isLoading = status === 'loading';
  const isAuthenticated = status === 'authenticated';

  const isAdmin = user?.role === 'admin';
  const isMaintenance = user?.role === 'maintenance';
  const isUser = user?.role === 'user';

  const canManageBookings = isAdmin || isMaintenance;
  const canManageRooms = isAdmin;
  const canManageUsers = isAdmin;
  const canViewReports = isAdmin;
  const canManageIssues = isAdmin || isMaintenance;

  return {
    user,
    session,
    isLoading,
    isAuthenticated,
    isAdmin,
    isMaintenance,
    isUser,
    canManageBookings,
    canManageRooms,
    canManageUsers,
    canViewReports,
    canManageIssues,
  };
}

