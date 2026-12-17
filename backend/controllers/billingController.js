import Product from '../models/Product.js'
import Bill from '../models/Bill.js'
import SalonSettings from '../models/SalonSettings.js'
import Service from '../models/Service.js'
import {
  calculateGSTBill,
  determineTaxType,
} from '../services/gstCalculator.js'

function generateBillNumber(ownerId) {
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0')
  return `INV-${dateStr}-${random}`
}

export async function getProducts(req, res, next) {
  try {
    const products = await Product.find({ ownerId: req.user.id, active: true }).sort({
      createdAt: -1,
    })
    return res.json({ products })
  } catch (error) {
    return next(error)
  }
}

export async function createProduct(req, res, next) {
  const { name, category, sku, price, hsnCode, gstRate, pricingMode } = req.body ?? {}

  if (!name || !category || price === undefined || price === null) {
    return res.status(400).json({ message: 'Name, category, and price are required.' })
  }

  try {
    const product = await Product.create({
      ownerId: req.user.id,
      name: name.trim(),
      category: category.trim(),
      sku: sku ? sku.trim() : '',
      price: Number(price),
      hsnCode: hsnCode ? hsnCode.trim() : '',
      gstRate: Number(gstRate) || 0,
      pricingMode: pricingMode || 'inclusive',
    })
    return res.status(201).json({ product })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'Product with this name already exists.' })
    }
    return next(error)
  }
}

export async function updateProduct(req, res, next) {
  const { name, category, sku, price, active, hsnCode, gstRate, pricingMode } = req.body ?? {}

  try {
    const product = await Product.findOne({
      _id: req.params.productId,
      ownerId: req.user.id,
    })

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    if (name !== undefined) product.name = name.trim()
    if (category !== undefined) product.category = category.trim()
    if (sku !== undefined) product.sku = sku.trim()
    if (price !== undefined) product.price = Number(price)
    if (hsnCode !== undefined) product.hsnCode = hsnCode.trim()
    if (gstRate !== undefined) product.gstRate = Number(gstRate)
    if (pricingMode !== undefined) product.pricingMode = pricingMode
    if (active !== undefined) product.active = active

    await product.save()
    return res.json({ product })
  } catch (error) {
    return next(error)
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.productId, ownerId: req.user.id },
      { active: false },
      { new: true },
    )

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    return res.json({ message: 'Product deactivated.' })
  } catch (error) {
    return next(error)
  }
}

export async function getBills(req, res, next) {
  try {
    const ownerId = req.user.id
    const { startDate, endDate, customerName, paymentMethod, paymentStatus } = req.query

    const filter = { ownerId, isDeleted: false }

    if (startDate || endDate) {
      filter.issuedAt = {}
      if (startDate) filter.issuedAt.$gte = new Date(startDate)
      if (endDate) filter.issuedAt.$lte = new Date(endDate)
    }
    if (customerName) {
      filter.customerName = { $regex: customerName, $options: 'i' }
    }
    if (paymentMethod) filter.paymentMethod = paymentMethod
    if (paymentStatus) filter.paymentStatus = paymentStatus

    const bills = await Bill.find(filter).sort({ issuedAt: -1 })
    return res.json({ bills })
  } catch (error) {
    return next(error)
  }
}

export async function createBill(req, res, next) {
  const {
    customerName,
    customerPhone,
    customerId,
    appointmentId,
    items,
    discountType,
    discountValue,
    paymentMethod,
    paymentStatus,
    placeOfSupplyState,
  } = req.body ?? {}

  if (!customerName || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Customer name and at least one item are required.' })
  }

  if (!paymentMethod) {
    return res.status(400).json({ message: 'Payment method is required.' })
  }

  try {
    // Get salon settings for GST configuration
    const settings = await SalonSettings.findOne({ ownerId: req.user.id })

    const gstConfig = {
      isGstRegistered: settings?.gstRegistered || false,
      gstRegistrationScheme: settings?.gstRegistrationScheme || 'none',
    }

    // Determine tax type based on supplier location and place of supply
    const supplierState = settings?.businessState || ''
    const placeOfSupply = placeOfSupplyState || supplierState // Default to supplier state if not provided
    const taxType = determineTaxType(supplierState, placeOfSupply, gstConfig.isGstRegistered)

    gstConfig.taxType = taxType

    // Enrich items with GST rate and pricing mode from Service/Product models
    const enrichedItems = []
    for (const item of items) {
      let gstRate = 0
      let pricingMode = 'inclusive'

      if (item.type === 'service' && item.itemId) {
        const service = await Service.findById(item.itemId)
        if (service) {
          gstRate = service.gstRate || 0
          pricingMode = service.pricingMode || 'inclusive'
        }
      } else if (item.type === 'product' && item.itemId) {
        const product = await Product.findById(item.itemId)
        if (product) {
          gstRate = product.gstRate || 0
          pricingMode = product.pricingMode || 'inclusive'
        }
      }

      enrichedItems.push({
        type: item.type,
        itemId: item.itemId || null,
        name: item.name.trim(),
        quantity: Number(item.quantity) || 1,
        unitPrice: Number(item.unitPrice) || 0,
        gstRate,
        pricingMode,
      })
    }

    // Calculate GST using the GST calculation engine
    const calculation = calculateGSTBill({
      items: enrichedItems,
      gstConfig,
      discount: {
        type: discountType || 'none',
        value: Number(discountValue) || 0,
      },
    })

    const billNumber = generateBillNumber(req.user.id)

    const bill = await Bill.create({
      ownerId: req.user.id,
      customerId: customerId || null,
      customerName: customerName.trim(),
      customerPhone: customerPhone ? customerPhone.trim() : '',
      appointmentId: appointmentId || null,
      items: enrichedItems.map((item) => ({
        type: item.type,
        itemId: item.itemId,
        itemModel: item.type === 'service' ? 'Service' : 'Product',
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total,
      })),
      subtotal: calculation.subtotal,
      taxAmount: calculation.totalGST,
      discountType: discountType || 'none',
      discountValue: Number(discountValue) || 0,
      discountAmount: calculation.discountAmount,
      grandTotal: calculation.grandTotal,
      paymentMethod,
      paymentStatus: paymentStatus || 'paid',
      billNumber,
      // GST breakdown
      taxableAmount: calculation.taxableAmount,
      cgstAmount: calculation.cgstAmount,
      sgstAmount: calculation.sgstAmount,
      igstAmount: calculation.igstAmount,
      taxType,
      gstRegistrationType: gstConfig.gstRegistrationScheme,
      placeOfSupplyState: placeOfSupply || supplierState,
    })

    // If linked to an appointment, mark it as completed
    if (appointmentId) {
      const Appointment = (await import('../models/Appointment.js')).default
      await Appointment.findOneAndUpdate(
        { _id: appointmentId, ownerId: req.user.id },
        { status: 'Completed' },
      )
    }

    return res.status(201).json({ bill })
  } catch (error) {
    return next(error)
  }
}

export async function getBill(req, res, next) {
  try {
    const bill = await Bill.findOne({
      _id: req.params.billId,
      ownerId: req.user.id,
      isDeleted: false,
    })

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found.' })
    }

    return res.json({ bill })
  } catch (error) {
    return next(error)
  }
}

export async function getBillInvoice(req, res, next) {
  try {
    const bill = await Bill.findOne({
      _id: req.params.billId,
      ownerId: req.user.id,
      isDeleted: false,
    })

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found.' })
    }

    const settings = await SalonSettings.findOne({ ownerId: req.user.id })

    return res.json({
      bill,
      salon: {
        name: settings?.salonName || 'My Salon',
        phone: settings?.phone || '',
        address: settings?.address || '',
        gstIN: settings?.gstin || '',
        gstRegistered: settings?.gstRegistered || false,
        businessState: settings?.businessState || '',
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function updateBillPaymentStatus(req, res, next) {
  const { paymentStatus } = req.body ?? {}

  if (!paymentStatus || !['paid', 'pending'].includes(paymentStatus)) {
    return res.status(400).json({ message: 'Valid payment status is required.' })
  }

  try {
    const bill = await Bill.findOneAndUpdate(
      { _id: req.params.billId, ownerId: req.user.id, isDeleted: false },
      { paymentStatus },
      { new: true },
    )

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found.' })
    }

    return res.json({ bill })
  } catch (error) {
    return next(error)
  }
}
