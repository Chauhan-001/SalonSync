import bcrypt from 'bcryptjs'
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
