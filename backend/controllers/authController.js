import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const COOKIE_BASE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
}

const sendTokenResponse = (res, user, statusCode, message, rememberMe = false) => {
  const token = generateToken(user._id)
  res.cookie('token', token, {
    ...COOKIE_BASE,
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 1 * 24 * 60 * 60 * 1000,
  })
  const userObj = user.toObject()
  delete userObj.password
  return res.status(statusCode).json({ success: true, message, user: userObj })
}

/* ── POST /api/auth/register ───────────────────────────────────────── */
export const register = async (req, res) => {
  try {
    const {
      firstName, lastName, gender,
      email, mobile,
      educationLevel, grade, collegeName, courseName, passoutYear,
      interests, password,
    } = req.body

    if (!firstName?.trim())
      return res.status(400).json({ success: false, message: 'First name is required.' })
    if (!email?.trim() || !isValidEmail(email))
      return res.status(400).json({ success: false, message: 'A valid email address is required.' })
    if (!password || password.length < 8)
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' })
    if (!educationLevel)
      return res.status(400).json({ success: false, message: 'Education level is required.' })

    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing)
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' })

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
      role: 'student',
    })

    return sendTokenResponse(res, user, 201, 'Account created successfully! Welcome to YT-Gurukul.')
  } catch (error) {
    console.error('Register error:', error.message)
    if (error.code === 11000)
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' })
    return res.status(500).json({ success: false, message: 'Registration failed. Please try again.' })
  }
}

/* ── POST /api/auth/login ──────────────────────────────────────────── */
export const login = async (req, res) => {
  try {
    const { email, password, rememberMe = false } = req.body

    if (!email?.trim() || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required.' })

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')
    if (!user)
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })

    const isMatch = await user.matchPassword(password)
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })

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

/* ── POST /api/auth/logout ─────────────────────────────────────────── */
export const logout = (req, res) => {
  res.cookie('token', '', { ...COOKIE_BASE, maxAge: 0 })
  return res.status(200).json({ success: true, message: 'Logged out successfully.' })
}

/* ── GET /api/auth/me (protected) ─────────────────────────────────── */
export const getMe = async (req, res) => {
  return res.status(200).json({ success: true, user: req.user })
}

/* ── PUT /api/auth/profile (protected) ────────────────────────────────
   Updates editable profile fields. Email/password have their own routes.
 ─────────────────────────────────────────────────────────────────────── */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id
    const {
      firstName, lastName, gender, mobile,
      educationLevel, grade, collegeName, courseName, passoutYear,
      interests,
    } = req.body

    if (!firstName?.trim())
      return res.status(400).json({ success: false, message: 'First name is required.' })

    const update = {
      firstName:      firstName.trim(),
      lastName:       lastName?.trim()     ?? '',
      gender:         gender               ?? '',
      mobile:         mobile?.trim()       ?? '',
      educationLevel: educationLevel       ?? '',
      grade:          grade                ?? '',
      collegeName:    collegeName?.trim()  ?? '',
      courseName:     courseName?.trim()   ?? '',
      passoutYear:    passoutYear          ?? '',
      interests:      Array.isArray(interests) ? interests : [],
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: update },
      { new: true, runValidators: true }
    )
    if (!user)
      return res.status(404).json({ success: false, message: 'User not found.' })

    return res.json({ success: true, message: 'Profile updated successfully!', user: user.toObject() })
  } catch (err) {
    console.error('updateProfile error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to update profile.' })
  }
}

/* ── PUT /api/auth/password (protected) ───────────────────────────────
   Changes the student's own password after verifying the current one.
 ─────────────────────────────────────────────────────────────────────── */
export const changePassword = async (req, res) => {
  try {
    const userId = req.user._id
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword)
      return res.status(400).json({ success: false, message: 'Current and new password are both required.' })
    if (newPassword.length < 8)
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' })
    if (currentPassword === newPassword)
      return res.status(400).json({ success: false, message: 'New password must be different from the current password.' })

    const user = await User.findById(userId).select('+password')
    if (!user)
      return res.status(404).json({ success: false, message: 'User not found.' })

    const isMatch = await user.matchPassword(currentPassword)
    if (!isMatch)
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' })

    user.password = newPassword
    await user.save()

    return res.json({ success: true, message: 'Password changed successfully!' })
  } catch (err) {
    console.error('changePassword error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to change password.' })
  }
}
