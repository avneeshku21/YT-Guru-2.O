import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import AppRoutes from './routes/AppRoutes'
import RoleSwitcherBanner from './components/admin/RoleSwitcherBanner'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
        <RoleSwitcherBanner />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App

