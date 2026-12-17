import { Router } from 'express'
import {
  cancelOwnerAppointment,
  createOwnerAppointment,
  createOwnerCustomer,
  createOwnerStaff,
  deleteOwnerStaff,
  getOwnerAnalytics,
  getOwnerDashboard,
  getOwnerReviews,
  getOwnerSettings,
  getOwnerStaff,
  getOwnerStaffHistory,
  listOwnerAppointments,
  listOwnerCustomers,
  listOwnerServices,
  permanentDeleteOwnerStaff,
  rescheduleOwnerAppointment,
  restoreOwnerStaff,
  saveOwnerService,
  updateOwnerSettings,
  updateOwnerService,
  updateOwnerStaff,
  updateOwnerAppointmentStatus,
} from '../controllers/ownerController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('owner'))

router.get('/dashboard', getOwnerDashboard)
router.get('/analytics', getOwnerAnalytics)
router.get('/services', listOwnerServices)
router.post('/services', saveOwnerService)
router.patch('/services/:serviceId', updateOwnerService)
router.get('/appointments', listOwnerAppointments)
router.post('/appointments', createOwnerAppointment)
router.patch('/appointments/:appointmentId/cancel', cancelOwnerAppointment)
router.patch('/appointments/:appointmentId/reschedule', rescheduleOwnerAppointment)
router.patch('/appointments/:appointmentId/status', updateOwnerAppointmentStatus)
router.get('/customers', listOwnerCustomers)
router.post('/customers', createOwnerCustomer)
router.get('/staff', getOwnerStaff)
router.get('/staff/history', getOwnerStaffHistory)
router.post('/staff', createOwnerStaff)
router.patch('/staff/:staffId', updateOwnerStaff)
router.patch('/staff/:staffId/restore', restoreOwnerStaff)
router.delete('/staff/:staffId', deleteOwnerStaff)
router.delete('/staff/:staffId/permanent', permanentDeleteOwnerStaff)
router.get('/reviews', getOwnerReviews)
router.get('/settings', getOwnerSettings)
router.put('/settings', updateOwnerSettings)

export default router
