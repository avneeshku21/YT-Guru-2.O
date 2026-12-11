import { Route, Routes, Navigate } from 'react-router-dom'
import WelcomePage          from '../pages/WelcomePage'
import Login                from '../pages/public/Login'
import Register             from '../pages/public/Register'
import VerifyCertificate    from '../pages/public/VerifyCertificate'
import Dashboard            from '../pages/student/Dashboard'
import Explore              from '../pages/student/Explore'
import Watch                from '../pages/student/Watch'
import Analytics            from '../pages/student/Analytics'
import Certificates         from '../pages/student/Certificates'
import ProtectedRoute       from '../components/auth/ProtectedRoute'

const Student = ({ children }) => (
  <ProtectedRoute roles={['student', 'admin']}>{children}</ProtectedRoute>
)

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"                   element={<WelcomePage />} />
      <Route path="/login"              element={<Login />} />
      <Route path="/register"           element={<Register />} />
      <Route path="/verify/:certId"     element={<VerifyCertificate />} />

      {/* Protected */}
      <Route path="/dashboard"          element={<Student><Dashboard /></Student>} />
      <Route path="/explore"            element={<Student><Explore /></Student>} />
      <Route path="/watch/:videoId"     element={<Student><Watch /></Student>} />
      <Route path="/analytics"          element={<Student><Analytics /></Student>} />
      <Route path="/certificates"       element={<Student><Certificates /></Student>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
