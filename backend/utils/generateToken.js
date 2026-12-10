import jwt from 'jsonwebtoken'

/**
 * Signs a JWT token for the given user id.
 * Expires in 7 days by default.
 */
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })

export default generateToken
