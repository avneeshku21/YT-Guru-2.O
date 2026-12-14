import { AuthProvider } from './context/AuthContext'
import AppRoutes from './routes/AppRoutes'
import RoleSwitcherBanner from './components/admin/RoleSwitcherBanner'

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <RoleSwitcherBanner />
    </AuthProvider>
  )
}

export default App

