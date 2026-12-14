import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

/**
 * ProtectedRoute – guards any route that requires authentication.
 *
 * Props:
 *   children  – the page component to render when access is granted.
 *   roles     – optional array of allowed roles, e.g. ['admin'].
 *               If omitted, any authenticated user is allowed.
 *
 * Behaviour:
 *   - While the initial /me check is running, shows a full-page loader
 *     so the user never sees a flash-redirect to /login.
 *   - Unauthenticated users are redirected to /login with the original
 *     location saved in state so Login can redirect back after success.
 *   - Authenticated users whose role is not in `roles` get a 403 page.
 */
function ProtectedRoute({ children, roles, useRealRole = false }) {
  const { user, loading, isAuthenticated, activeRole } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f7fa]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#0866D9] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading…</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Admin routes always check the real role (not the previewed one)
  const roleToCheck = useRealRole ? user.role : activeRole

  if (roles && !roles.includes(roleToCheck)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f7fa]">
        <div className="text-center">
          <p className="text-4xl font-bold text-[#14213D] mb-2">403</p>
          <p className="text-gray-500">You don&apos;t have permission to view this page.</p>
        </div>
      </div>
    )
  }

  return children
}

export default ProtectedRoute
