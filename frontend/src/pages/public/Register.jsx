import { useState } from 'react'
import { Link, useNavigate, Navigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Info, ChevronDown } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import FormInput from '../../components/auth/FormInput'
import PasswordInput from '../../components/auth/PasswordInput'
import AuthButton from '../../components/auth/AuthButton'
import Logo from '../../components/Logo'
import { useAuth } from '../../hooks/useAuth'

/* ── Constants ── */
const EDUCATION_LEVELS = [
  { value: 'school', label: 'School Student' },
  { value: 'college', label: 'College Student' },
  { value: 'graduate', label: 'Graduate' },
  { value: 'working', label: 'Working Professional' },
  { value: 'other', label: 'Other' },
]

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'prefer_not', label: 'Prefer Not to Say' },
]

const SCHOOL_GRADES = Array.from({ length: 12 }, (_, i) => ({
  value: `grade_${i + 1}`,
  label: `Grade ${i + 1}`,
}))

const PASSOUT_YEARS = Array.from({ length: 11 }, (_, i) => {
  const y = new Date().getFullYear() + 5 - i
  return { value: String(y), label: String(y) }
})

const INTERESTS = [
  'Programming',
  'Web Development',
  'Data Science',
  'Artificial Intelligence',
  'Machine Learning',
  'Computer Science',
]

/* ── Helpers ── */
const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  gender: '',
  email: '',
  mobile: '',
  educationLevel: '',
  grade: '',
  collegeName: '',
  courseName: '',
  passoutYear: '',
  interests: [],
  password: '',
  confirmPassword: '',
  terms: false,
}

function validateForm(form) {
  const errors = {}

  if (!form.firstName.trim()) errors.firstName = 'First name is required.'
  if (!form.email.trim()) {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address.'
  }
  if (form.mobile && !/^\+?[\d\s\-().]{7,15}$/.test(form.mobile)) {
    errors.mobile = 'Enter a valid mobile number.'
  }
  if (!form.educationLevel) errors.educationLevel = 'Please select your education level.'
  if (form.educationLevel === 'school' && !form.grade) errors.grade = 'Please select your grade.'
  if (['college', 'graduate'].includes(form.educationLevel)) {
    if (!form.collegeName.trim()) errors.collegeName = 'College name is required.'
    if (!form.courseName.trim()) errors.courseName = 'Course name is required.'
  }
  if (form.educationLevel === 'college' && !form.passoutYear)
    errors.passoutYear = 'Please select a passout year.'

  if (!form.password) {
    errors.password = 'Password is required.'
  } else if (form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }
  if (!form.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  if (!form.terms) errors.terms = 'You must accept the Terms & Conditions.'

  return errors
}

/* ── Status banner ── */
function StatusBanner({ status }) {
  if (!status) return null
  const isError = status.type === 'error'
  const isInfo = status.type === 'info'
  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl text-sm mb-5 border
        ${
          isError
            ? 'bg-red-50 border-red-200 text-red-700'
            : isInfo
            ? 'bg-amber-50 border-amber-200 text-amber-700'
            : 'bg-green-50 border-green-200 text-green-700'
        }`}
    >
      <span className="mt-0.5 shrink-0">
        {isError ? <AlertCircle size={16} /> : isInfo ? <Info size={16} /> : <CheckCircle2 size={16} />}
      </span>
      <span>{status.text}</span>
    </div>
  )
}

/* ── Section heading ── */
function SectionHeading({ children }) {
  return (
    <p className="text-xs font-semibold text-[#0866D9] uppercase tracking-widest mb-3 mt-1">
      {children}
    </p>
  )
}

/* ── Custom select ── */
function SelectInput({ label, name, value, onChange, error, required, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-gray-700 dark:text-slate-300">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className={`w-full appearance-none px-4 py-2.5 pr-10 rounded-xl border text-sm bg-white dark:bg-slate-700 outline-none
            transition-all duration-150 cursor-pointer
            ${!value ? 'text-gray-400 dark:text-slate-500' : 'text-gray-900 dark:text-slate-100'}
            ${
              error
                ? 'border-red-400 dark:border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                : 'border-gray-300 dark:border-slate-600 focus:border-[#0866D9] focus:ring-2 focus:ring-[#0866D9]/10'
            }`}
        >
          {children}
        </select>
        <ChevronDown
          size={16}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 pointer-events-none"
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  )
}

/* ── Interest chip ── */
function InterestChip({ label, selected, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 cursor-pointer
        ${
          selected
            ? 'bg-[#0866D9] border-[#0866D9] text-white shadow-sm'
            : 'bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] dark:hover:border-blue-400 dark:hover:text-blue-400'
        }`}
    >
      {label}
    </button>
  )
}

function GenderChips({ value, onChange, error }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Gender</label>
      <div className="flex flex-wrap gap-2">
        {GENDERS.map((g) => (
          <button
            key={g.value}
            type="button"
            onClick={() => onChange(g.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-150 cursor-pointer
              ${
                value === g.value
                  ? 'bg-[#0866D9] border-[#0866D9] text-white'
                  : 'bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9]'
              }`}
          >
            {g.label}
          </button>
        ))}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

/* ── Register page ── */
function Register() {
  const navigate = useNavigate()
  const { register, isAuthenticated, loading: authLoading } = useAuth()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  // Already logged-in users shouldn't see the register page
  if (!authLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const clearError = (name) => {
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    // When education level changes, reset conditional fields
    if (name === 'educationLevel') {
      setForm((prev) => ({
        ...prev,
        educationLevel: value,
        grade: '',
        collegeName: '',
        courseName: '',
        passoutYear: '',
      }))
      setErrors((prev) => ({
        ...prev,
        educationLevel: '',
        grade: '',
        collegeName: '',
        courseName: '',
        passoutYear: '',
      }))
      return
    }
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    clearError(name)
    if (status) setStatus(null)
  }

  const handleGender = (val) => {
    setForm((prev) => ({ ...prev, gender: val }))
  }

  const toggleInterest = (interest) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validateForm(form)
    if (Object.keys(errs).length) {
      setErrors(errs)
      // Scroll to first error
      const firstKey = Object.keys(errs)[0]
      document.getElementById(firstKey)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setLoading(true)
    setStatus(null)

    // Build payload (never send raw confirmPassword)
    const { confirmPassword, terms, ...payload } = form
    payload.role = 'student' // Always register as student

    try {
      const data = await register(payload)
      setStatus({ type: 'success', text: data.message || 'Account created! Redirecting to login…' })
      setForm(EMPTY_FORM)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      const serverMsg = err.response?.data?.message
      if (!err.response) {
        setStatus({
          type: 'error',
          text: 'Could not connect to the server. Please ensure the backend is running on port 5000.',
        })
      } else {
        setStatus({ type: 'error', text: serverMsg || 'Registration failed. Please try again.' })
      }
    } finally {
      setLoading(false)
    }
  }

  /* ── Conditional education fields ── */
  const renderEducationFields = () => {
    switch (form.educationLevel) {
      case 'school':
        return (
          <SelectInput
            label="Grade"
            name="grade"
            value={form.grade}
            onChange={handleChange}
            error={errors.grade}
            required
          >
            <option value="">Select your grade</option>
            {SCHOOL_GRADES.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </SelectInput>
        )
      case 'college':
        return (
          <div className="flex flex-col gap-4">
            <FormInput
              label="College / University Name"
              name="collegeName"
              value={form.collegeName}
              onChange={handleChange}
              error={errors.collegeName}
              required
              placeholder="e.g. Delhi University"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Course / Branch"
                name="courseName"
                value={form.courseName}
                onChange={handleChange}
                error={errors.courseName}
                required
                placeholder="e.g. B.Tech CSE"
              />
              <SelectInput
                label="Passout Year"
                name="passoutYear"
                value={form.passoutYear}
                onChange={handleChange}
                error={errors.passoutYear}
                required
              >
                <option value="">Select year</option>
                {PASSOUT_YEARS.map((y) => (
                  <option key={y.value} value={y.value}>
                    {y.label}
                  </option>
                ))}
              </SelectInput>
            </div>
          </div>
        )
      case 'graduate':
        return (
          <div className="flex flex-col gap-4">
            <FormInput
              label="College / University Name"
              name="collegeName"
              value={form.collegeName}
              onChange={handleChange}
              error={errors.collegeName}
              required
              placeholder="e.g. IIT Bombay"
            />
            <FormInput
              label="Degree / Course"
              name="courseName"
              value={form.courseName}
              onChange={handleChange}
              error={errors.courseName}
              required
              placeholder="e.g. B.E. Electronics"
            />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <AuthLayout>
      {/* Logo */}
      <div className="mb-6 flex justify-center">
        <Logo size="lg" />
      </div>

      {/* Heading */}
      <h1 className="text-2xl sm:text-3xl font-bold text-[#14213D] dark:text-slate-100 mb-1">Create Your Account</h1>
      <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">Start your learning journey with YT-Gurukul.</p>

      <StatusBanner status={status} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">

        {/* ── Personal Info ── */}
        <SectionHeading>Personal Info</SectionHeading>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="First Name"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            error={errors.firstName}
            required
            placeholder="e.g. Rahul"
            autoComplete="given-name"
          />
          <FormInput
            label="Last Name"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            error={errors.lastName}
            placeholder="e.g. Sharma"
            autoComplete="family-name"
          />
        </div>

        <GenderChips value={form.gender} onChange={handleGender} error={errors.gender} />

        {/* ── Contact ── */}
        <div className="border-t border-gray-100 pt-4">
          <SectionHeading>Contact</SectionHeading>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <FormInput
              label="Mobile Number"
              name="mobile"
              type="tel"
              value={form.mobile}
              onChange={handleChange}
              error={errors.mobile}
              placeholder="+91 98765 43210"
              autoComplete="tel"
            />
          </div>
        </div>

        {/* ── Education ── */}
        <div className="border-t border-gray-100 pt-4">
          <SectionHeading>Education</SectionHeading>
          <div className="flex flex-col gap-4">
            <SelectInput
              label="Education Level"
              name="educationLevel"
              value={form.educationLevel}
              onChange={handleChange}
              error={errors.educationLevel}
              required
            >
              <option value="">Select your education level</option>
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </SelectInput>

            {form.educationLevel && (
              <div className="bg-blue-50/50 rounded-xl p-4 border border-[#0866D9]/10">
                {renderEducationFields()}
              </div>
            )}
          </div>
        </div>

        {/* ── Learning Interests ── */}
        <div className="border-t border-gray-100 pt-4">
          <SectionHeading>Learning Interests (optional)</SectionHeading>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((interest) => (
              <InterestChip
                key={interest}
                label={interest}
                selected={form.interests.includes(interest)}
                onToggle={() => toggleInterest(interest)}
              />
            ))}
          </div>
        </div>

        {/* ── Password ── */}
        <div className="border-t border-gray-100 pt-4">
          <SectionHeading>Security</SectionHeading>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <PasswordInput
              label="Password"
              name="password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              required
              placeholder="Min. 8 characters"
              autoComplete="new-password"
            />
            <PasswordInput
              label="Confirm Password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              required
              placeholder="Re-enter password"
              autoComplete="new-password"
            />
          </div>

          {/* Password strength hint */}
          {form.password && (
            <div className="mt-2 flex items-center gap-2">
              {[8, 12, 16].map((min) => (
                <div
                  key={min}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    form.password.length >= min ? 'bg-[#0866D9]' : 'bg-gray-200'
                  }`}
                />
              ))}
              <span className="text-xs text-gray-400 ml-1">
                {form.password.length < 8
                  ? 'Too short'
                  : form.password.length < 12
                  ? 'Fair'
                  : form.password.length < 16
                  ? 'Good'
                  : 'Strong'}
              </span>
            </div>
          )}
        </div>

        {/* ── Terms ── */}
        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              name="terms"
              checked={form.terms}
              onChange={handleChange}
              className="w-4 h-4 mt-0.5 shrink-0 rounded border-gray-300 accent-[#0866D9] cursor-pointer"
            />
            <span className="text-sm text-gray-600">
              I agree to the{' '}
              <button type="button" className="text-[#0866D9] hover:underline font-medium">
                Terms &amp; Conditions
              </button>{' '}
              and{' '}
              <button type="button" className="text-[#0866D9] hover:underline font-medium">
                Privacy Policy
              </button>
            </span>
          </label>
          {errors.terms && <p className="text-xs text-red-500 ml-6">{errors.terms}</p>}
        </div>

        {/* ── Submit ── */}
        <AuthButton type="submit" loading={loading} className="mt-1">
          {loading ? 'Creating Account…' : 'Create Account'}
        </AuthButton>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-gray-200 dark:bg-slate-600" />
        <span className="text-xs text-gray-400 dark:text-slate-500">already registered?</span>
        <div className="flex-1 h-px bg-gray-200 dark:bg-slate-600" />
      </div>

      {/* Switch to Login */}
      <p className="text-center text-sm text-gray-500 dark:text-slate-400 pb-2">
        Already have an account?{' '}
        <Link to="/login" className="text-[#0866D9] dark:text-blue-400 font-semibold hover:underline">
          Login
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Register
