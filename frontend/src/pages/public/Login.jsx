import { useState } from 'react'
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { Mail, AlertCircle, CheckCircle2 } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import FormInput from '../../components/auth/FormInput'
import PasswordInput from '../../components/auth/PasswordInput'
import AuthButton from '../../components/auth/AuthButton'
import Logo from '../../components/Logo'
import { useAuth } from '../../hooks/useAuth'

/* ── Validation ── */
function validateLoginForm({ email, password }) {
  const errors = {}
  if (!email.trim()) {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }
  if (!password) {
    errors.password = 'Password is required.'
  }
  return errors
}

function StatusBanner({ status }) {
  if (!status) return null
  const isError = status.type === 'error'
  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl text-sm mb-5 border
        ${isError
          ? 'bg-red-50 border-red-200 text-red-700'
          : 'bg-green-50 border-green-200 text-green-700'
        }`}
    >
      <span className="mt-0.5 shrink-0">
        {isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
      </span>
      <span>{status.text}</span>
    </div>
  )
}

/* ── Login page ── */
function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated, loading: authLoading } = useAuth()

  const [form, setForm] = useState({ email: '', password: '', rememberMe: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  // If already logged in, redirect to dashboard (or wherever they came from)
  if (!authLoading && isAuthenticated) {
    const from = location.state?.from?.pathname || '/dashboard'
    return <Navigate to={from} replace />
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
    if (status) setStatus(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validateLoginForm(form)
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    setLoading(true)
    setStatus(null)
    try {
      const data = await login(form.email, form.password, form.rememberMe)
      setStatus({ type: 'success', text: data.message || 'Login successful! Redirecting…' })
      const from = location.state?.from?.pathname
      const dest = from || (data.user?.role === 'admin' ? '/admin' : '/dashboard')
      setTimeout(() => navigate(dest, { replace: true }), 1000)
    } catch (err) {
      const serverMsg = err.response?.data?.message
      if (!err.response) {
        setStatus({ type: 'error', text: 'Could not connect to the server. Please ensure the backend is running.' })
      } else {
        setStatus({ type: 'error', text: serverMsg || 'Login failed. Please try again.' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      {/* Logo */}
      <div className="mb-8 flex justify-center">
        <Logo size="lg" />
      </div>

      {/* Heading */}
      <h1 className="text-2xl sm:text-3xl font-bold text-[#14213D] dark:text-slate-100 mb-1">Welcome Back!</h1>
      <p className="text-sm text-gray-500 dark:text-slate-400 mb-7">Continue your learning journey with YT-Gurukul.</p>

      <StatusBanner status={status} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Email */}
        <FormInput
          label="Email Address"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
          placeholder="you@example.com"
          autoComplete="email"
        />

        {/* Password */}
        <div className="flex flex-col gap-1">
          <PasswordInput
            label="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            required
            placeholder="Enter your password"
            autoComplete="current-password"
          />
          <div className="flex justify-end mt-0.5">
            <button
              type="button"
              className="text-xs text-[#0866D9] dark:text-blue-400 hover:underline font-medium"
            >
              Forgot Password?
            </button>
          </div>
        </div>

        {/* Remember Me */}
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            name="rememberMe"
            checked={form.rememberMe}
            onChange={handleChange}
            className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 accent-[#0866D9] cursor-pointer"
          />
          <span className="text-sm text-gray-600 dark:text-slate-300">Remember me</span>
        </label>

        {/* Submit */}
        <AuthButton type="submit" loading={loading} className="mt-2">
          {loading ? 'Logging in…' : 'Login'}
        </AuthButton>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-gray-200 dark:bg-slate-600" />
        <span className="text-xs text-gray-400 dark:text-slate-500">or</span>
        <div className="flex-1 h-px bg-gray-200 dark:bg-slate-600" />
      </div>

      {/* Switch to Register */}
      <p className="text-center text-sm text-gray-500 dark:text-slate-400">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-[#0866D9] dark:text-blue-400 font-semibold hover:underline">
          Create Account
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Login
