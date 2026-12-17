import { Router } from 'express'
import {
  deleteAccount,
  forgotPassword,
  getCurrentUser,
  logoutUser,
  loginUser,
  registerUser,
  resetPassword,
} from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/register', registerUser)
router.post('/login', loginUser)
router.get('/me', requireAuth, getCurrentUser)
router.post('/logout', requireAuth, logoutUser)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)
router.delete('/me', requireAuth, deleteAccount)

export default router
