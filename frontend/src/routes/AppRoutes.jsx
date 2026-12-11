import { Route, Routes, Navigate } from 'react-router-dom'
import WelcomePage from '../pages/WelcomePage'
import Login       from '../pages/public/Login'
import Register    from '../pages/public/Register'
import Dashboard   from '../pages/student/Dashboard'
import Explore     from '../pages/student/Explore'
import Watch       from '../pages/student/Watch'
import ProtectedRoute from '../components/auth/ProtectedRoute'

const Student = ({ children }) => (
  <ProtectedRoute roles={['student', 'admin']}>{children}</ProtectedRoute>
)

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"         element={<WelcomePage />} />
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected – students + admins */}
      <Route path="/dashboard"       element={<Student><Dashboard /></Student>} />
      <Route path="/explore"         element={<Student><Explore /></Student>} />
      <Route path="/watch/:videoId"  element={<Student><Watch /></Student>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
