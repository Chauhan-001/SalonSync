import { Router } from 'express'
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getBills,
  createBill,
  getBill,
  getBillInvoice,
  updateBillPaymentStatus,
} from '../controllers/billingController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('owner'))

// Product routes
router.get('/billing/products', getProducts)
router.post('/billing/products', createProduct)
router.patch('/billing/products/:productId', updateProduct)
router.delete('/billing/products/:productId', deleteProduct)

// Bill routes
router.get('/billing/bills', getBills)
router.post('/billing/bills', createBill)
router.get('/billing/bills/:billId', getBill)
router.get('/billing/bills/:billId/invoice', getBillInvoice)
router.patch('/billing/bills/:billId/payment-status', updateBillPaymentStatus)

export default router
