import jwt from 'jsonwebtoken'
import User from '../models/User.js'

/**
 * protect – verifies the JWT stored in the HTTP-only cookie.
 * On success, attaches req.user (without password) and calls next().
 */
const protect = async (req, res, next) => {
  const token = req.cookies?.token

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized – please log in.' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.id).select('-password')
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User no longer exists.' })
    }
    next()
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired – please log in again.' })
  }
}

/**
 * authorizeRoles(...roles) – must be used AFTER protect.
 * Example: router.delete('/admin/users/:id', protect, authorizeRoles('admin'), handler)
 */
export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied – requires role: ${roles.join(' or ')}.`,
    })
  }
  next()
}

export default protect
