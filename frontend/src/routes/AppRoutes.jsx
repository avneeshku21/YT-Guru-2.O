import { Route, Routes, Navigate } from 'react-router-dom'
import WelcomePage from '../pages/WelcomePage'
import Login from '../pages/public/Login'
import Register from '../pages/public/Register'
import Dashboard from '../pages/student/Dashboard'
import ProtectedRoute from '../components/auth/ProtectedRoute'

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<WelcomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected – students only */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={['student', 'admin']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
