import { Route, Routes } from 'react-router-dom'
import WelcomePage from '../pages/WelcomePage'
import Login from '../pages/public/Login'
import Register from '../pages/public/Register'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  )
}

export default AppRoutes
