import jwt from 'jsonwebtoken'
import { jwtSecret } from '../config/auth.js'
import User from '../models/User.js'

export async function requireAuth(req, res, next) {
  const token = req.cookies?.salonsync_token

  if (!token) {
    return res.status(401).json({ message: 'Please sign in to continue.' })
  }

  try {
    const payload = jwt.verify(token, jwtSecret)
    const user = await User.findById(payload.sub)

    if (!user) {
      return res.status(401).json({ message: 'Your session is no longer valid.' })
    }

    req.user = user
    return next()
  } catch {
    return res.status(401).json({ message: 'Your session is invalid or expired.' })
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({
        message: `This action requires a ${role} account.`,
      })
    }

    return next()
  }
}
