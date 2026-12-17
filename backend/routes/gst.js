import { Router } from 'express'
import {
  getGSTSettings,
  updateGSTSettings,
} from '../controllers/gstController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('owner'))

router.get('/gst/settings', getGSTSettings)
router.put('/gst/settings', updateGSTSettings)

export default router
