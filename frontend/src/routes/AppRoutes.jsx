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
import Profile              from '../pages/student/Profile'
import AdminOverview        from '../pages/admin/AdminOverview'
import AdminUsers           from '../pages/admin/AdminUsers'
import AdminCategories      from '../pages/admin/AdminCategories'
import AdminModeration      from '../pages/admin/AdminModeration'
import MyPlaylists          from '../pages/student/MyPlaylists'
import ProtectedRoute       from '../components/auth/ProtectedRoute'

const Student = ({ children }) => (
  <ProtectedRoute roles={['student', 'admin']}>{children}</ProtectedRoute>
)
const Admin = ({ children }) => (
  <ProtectedRoute roles={['admin']} useRealRole>{children}</ProtectedRoute>
)

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"               element={<WelcomePage />} />
      <Route path="/login"          element={<Login />} />
      <Route path="/register"       element={<Register />} />
      <Route path="/verify/:certId" element={<VerifyCertificate />} />

      {/* Student */}
      <Route path="/dashboard"      element={<Student><Dashboard /></Student>} />
      <Route path="/explore"        element={<Student><Explore /></Student>} />
      <Route path="/watch/:videoId" element={<Student><Watch /></Student>} />
      <Route path="/analytics"      element={<Student><Analytics /></Student>} />
      <Route path="/certificates"   element={<Student><Certificates /></Student>} />
      <Route path="/profile"        element={<Student><Profile /></Student>} />
      <Route path="/playlists"      element={<Student><MyPlaylists /></Student>} />

      {/* Admin */}
      <Route path="/admin"            element={<Admin><AdminOverview /></Admin>} />
      <Route path="/admin/users"      element={<Admin><AdminUsers /></Admin>} />
      <Route path="/admin/categories" element={<Admin><AdminCategories /></Admin>} />
      <Route path="/admin/moderation" element={<Admin><AdminModeration /></Admin>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
