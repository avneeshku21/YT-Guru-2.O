import jwt from 'jsonwebtoken'
import User from '../models/User.js'

/**
 * Protect middleware – verifies the JWT sent as:
 *   - Authorization: Bearer <token>   (used by the React frontend)
 *   - Cookie: token=<token>           (optional, for server-side flows)
 *
 * On success, attaches `req.user` (without password) and calls next().
 */
const protect = async (req, res, next) => {
  let token

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]
  } else if (req.cookies?.token) {
    token = req.cookies.token
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized – no token provided.' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.id).select('-password')
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found.' })
    }
    next()
  } catch {
    return res.status(401).json({ success: false, message: 'Not authorized – token is invalid or expired.' })
  }
}

export default protect
