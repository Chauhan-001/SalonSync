import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { jwtSecret, sessionDurationMs } from '../config/auth.js'
import User from '../models/User.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const allowedRoles = new Set(['customer', 'owner'])

export async function registerUser(req, res, next) {
  const { name, email, password, role } = req.body ?? {}
  const errors = {}

  if (typeof name !== 'string' || !name.trim()) {
    errors.name = 'Name is required.'
  } else if (name.trim().length > 100) {
    errors.name = 'Name must be 100 characters or fewer.'
  }

  if (typeof email !== 'string' || !email.trim()) {
    errors.email = 'Email address is required.'
  } else if (
    email.trim().length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    errors.email = 'Enter a valid email address.'
  }

  if (typeof password !== 'string' || !password) {
    errors.password = 'Password is required.'
  } else if (Buffer.byteLength(password, 'utf8') > 72) {
    errors.password = 'Password must be 72 bytes or fewer.'
  }

  if (typeof role !== 'string' || !allowedRoles.has(role)) {
    errors.role = 'Choose a valid account type.'
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: 'Please correct the submitted fields.',
      errors,
    })
  }

  try {
    const normalizedEmail = email.trim().toLowerCase()
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
    })

    return res.status(201).json({
      message: 'Account created.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: { email: 'Email address is already registered.' },
      })
    }

    return next(error)
  }
}

export async function loginUser(req, res, next) {
  const { email, password } = req.body ?? {}
  const errors = {}

  if (typeof email !== 'string' || !email.trim()) {
    errors.email = 'Email address is required.'
  } else if (
    email.trim().length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    errors.email = 'Enter a valid email address.'
  }

  if (typeof password !== 'string' || !password) {
    errors.password = 'Password is required.'
  } else if (Buffer.byteLength(password, 'utf8') > 72) {
    errors.password = 'Password is invalid.'
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: 'Please correct the submitted fields.',
      errors,
    })
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+passwordHash')

    const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash))

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Email or password is incorrect.',
      })
    }

    const token = jwt.sign(
      { role: user.role },
      jwtSecret,
      { subject: user.id, expiresIn: '1d' },
    )

    res.cookie('salonsync_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: sessionDurationMs,
      path: '/api',
    })

    return res.status(200).json({
      message: 'Signed in successfully.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function getCurrentUser(req, res) {
  return res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  })
}

export function logoutUser(req, res) {
  res.clearCookie('salonsync_token', {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api',
  })
  return res.json({ message: 'Signed out.' })
}

export async function forgotPassword(req, res, next) {
  const { email } = req.body ?? {}

  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ message: 'Email address is required.' })
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() })

    if (!user) {
      return res.status(200).json({ message: 'If an account exists, a reset link has been sent.' })
    }

    const token = randomBytes(32).toString('hex')
    const expires = new Date(Date.now() + 60 * 60 * 1000)

    user.resetPasswordToken = token
    user.resetPasswordExpires = expires
    await user.save()

    await sendPasswordResetEmail(user.email, token)

    return res.status(200).json({ message: 'If an account exists, a reset link has been sent.' })
  } catch (error) {
    return next(error)
  }
}

export async function resetPassword(req, res, next) {
  const { token, password } = req.body ?? {}

  if (!token || !password) {
    return res.status(400).json({ message: 'Token and password are required.' })
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Password must be 72 bytes or fewer.' })
  }

  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    })

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token.' })
    }

    user.passwordHash = await bcrypt.hash(password, 12)
    user.resetPasswordToken = ''
    user.resetPasswordExpires = null
    await user.save()

    return res.status(200).json({ message: 'Password reset successfully.' })
  } catch (error) {
    return next(error)
  }
}

export async function deleteAccount(req, res, next) {
  try {
    await User.findByIdAndDelete(req.user.id)
    await Appointment.deleteMany({ customerId: req.user.id })
    await Appointment.deleteMany({ ownerId: req.user.id })
    await CustomerProfile.deleteMany({ ownerId: req.user.id })
    await SalonSettings.deleteOne({ ownerId: req.user.id })
    await Service.deleteMany({ ownerId: req.user.id })
    await Staff.deleteMany({ ownerId: req.user.id })
    await Review.deleteMany({ salonId: req.user.id })
    await Review.deleteMany({ customerId: req.user.id })

    res.clearCookie('salonsync_token', {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/api',
    })

    return res.json({ message: 'Account deleted successfully.' })
  } catch (error) {
    return next(error)
  }
}

async function sendPasswordResetEmail(email, token) {
  const resetUrl = `${process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}/reset-password?token=${token}`
  console.log(`[Password Reset] ${email}: ${resetUrl}`)
}
