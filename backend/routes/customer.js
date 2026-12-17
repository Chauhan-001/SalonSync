import { Router } from 'express'
import {
  cancelCustomerAppointment,
  createCustomerAppointment,
  createCustomerReview,
  getCustomerFavorites,
  getCustomerSalon,
  getCustomerReviews,
  listCustomerAppointments,
  listCustomerSalons,
  rescheduleCustomerAppointment,
  updateCustomerFavorites,
} from '../controllers/customerController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('customer'))

router.get('/salons', listCustomerSalons)
router.get('/salons/:salonSlug', getCustomerSalon)
router.get('/salons/:salonId/reviews', getCustomerReviews)
router.post('/salons/:salonId/reviews', createCustomerReview)
router.get('/appointments', listCustomerAppointments)
router.post('/appointments', createCustomerAppointment)
router.patch('/appointments/:appointmentId/cancel', cancelCustomerAppointment)
router.patch('/appointments/:appointmentId/reschedule', rescheduleCustomerAppointment)
router.get('/favorites', getCustomerFavorites)
router.put('/favorites', updateCustomerFavorites)

export default router
