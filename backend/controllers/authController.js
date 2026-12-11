import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'

/* ── helpers ── */
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const COOKIE_BASE = {
  httpOnly: true,                                          // JS cannot read this cookie
  secure: process.env.NODE_ENV === 'production',           // HTTPS only in production
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
}

/**
 * Sets the JWT in an HTTP-only cookie and returns user data (no token in body).
 * rememberMe=true → 30-day persistent cookie; false → 1-day session-like cookie.
 */
const sendTokenResponse = (res, user, statusCode, message, rememberMe = false) => {
  const token = generateToken(user._id)

  res.cookie('token', token, {
    ...COOKIE_BASE,
    maxAge: rememberMe
      ? 30 * 24 * 60 * 60 * 1000   // 30 days
      :  1 * 24 * 60 * 60 * 1000,  //  1 day
  })

  const userObj = user.toObject()
  delete userObj.password

  // Token is NOT sent in the body – it lives only in the HTTP-only cookie.
  return res.status(statusCode).json({ success: true, message, user: userObj })
}

/* ═══════════════════════════════════════════════════
   POST /api/auth/register
   Body: { firstName, lastName, gender, email, mobile,
           educationLevel, grade?, collegeName?, courseName?,
           passoutYear?, interests[], password }
   ═══════════════════════════════════════════════════ */
export const register = async (req, res) => {
  try {
    const {
      firstName, lastName, gender,
      email, mobile,
      educationLevel, grade, collegeName, courseName, passoutYear,
      interests,
      password,
    } = req.body

    // ── Basic validation ──
    if (!firstName?.trim()) {
      return res.status(400).json({ success: false, message: 'First name is required.' })
    }
    if (!email?.trim() || !isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'A valid email address is required.' })
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' })
    }
    if (!educationLevel) {
      return res.status(400).json({ success: false, message: 'Education level is required.' })
    }

    // ── Duplicate email check ──
    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' })
    }

    // ── Create user (role is always 'student') ──
    const user = await User.create({
      firstName: firstName.trim(),
      lastName:  lastName?.trim() ?? '',
      gender:    gender ?? '',
      email:     email.toLowerCase().trim(),
      mobile:    mobile?.trim() ?? '',
      educationLevel,
      grade:       grade ?? '',
      collegeName: collegeName?.trim() ?? '',
      courseName:  courseName?.trim() ?? '',
      passoutYear: passoutYear ?? '',
      interests:   Array.isArray(interests) ? interests : [],
      password,
      role: 'student',  // force – never trust client-sent role
    })

    return sendTokenResponse(res, user, 201, 'Account created successfully! Welcome to YT-Gurukul.')
  } catch (error) {
    console.error('Register error:', error.message)
    // Mongoose duplicate key
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' })
    }
    return res.status(500).json({ success: false, message: 'Registration failed. Please try again.' })
  }
}

/* ═══════════════════════════════════════════════════
   POST /api/auth/login
   Body: { email, password }
   ═══════════════════════════════════════════════════ */
export const login = async (req, res) => {
  try {
    const { email, password, rememberMe = false } = req.body

    if (!email?.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact support.',
        suspended: true,
      })
    }

    return sendTokenResponse(res, user, 200, `Welcome back, ${user.firstName}!`, rememberMe)
  } catch (error) {
    console.error('Login error:', error.message)
    return res.status(500).json({ success: false, message: 'Login failed. Please try again.' })
  }
}

/* ═══════════════════════════════════════════════════
   POST /api/auth/logout
   Clears the cookie (token in localStorage is cleared by the client)
   ═══════════════════════════════════════════════════ */
export const logout = (req, res) => {
  // Expire the cookie using the same settings it was created with
  res.cookie('token', '', { ...COOKIE_BASE, maxAge: 0 })
  return res.status(200).json({ success: true, message: 'Logged out successfully.' })
}

/* ═══════════════════════════════════════════════════
   GET /api/auth/me   (protected)
   Returns the currently logged-in user
   ═══════════════════════════════════════════════════ */
export const getMe = async (req, res) => {
  return res.status(200).json({ success: true, user: req.user })
}
