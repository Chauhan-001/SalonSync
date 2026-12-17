import mongoose from 'mongoose'

/**
 * GST Calculation Engine for SalonSync
 *
 * Handles GST calculations for Indian GST regime with support for:
 * - Inclusive and exclusive pricing
 * - CGST + SGST/UTGST for intra-state transactions
 * - IGST for inter-state transactions
 * - Composition taxpayer (no GST charged)
 * - Unregistered dealers (no GST charged)
 * - Rounding to 2 decimal places using integer paise arithmetic
 */

/**
 * Convert amount to paise (integer) to avoid floating-point errors
 * @param {number} amount - Amount in rupees
 * @returns {number} Amount in paise (integer)
 */
function toPaise(amount) {
  return Math.round(amount * 100)
}

/**
 * Convert paise back to rupees
 * @param {number} paise - Amount in paise
 * @returns {number} Amount in rupees
 */
function toRupees(paise) {
  return paise / 100
}

/**
 * Round amount to 2 decimal places using integer arithmetic
 * @param {number} amount - Amount in rupees
 * @returns {number} Rounded amount in rupees
 */
function round2(amount) {
  return Math.round(amount * 100) / 100
}

/**
 * Calculate GST for a single line item
 *
 * @param {Object} item - Line item with price, quantity, gstRate, pricingMode
 * @param {Object} gstConfig - GST configuration
 * @param {boolean} gstConfig.isGstRegistered - Is salon GST registered
 * @param {string} gstConfig.gstRegistrationScheme - 'regular' or 'composition'
 * @param {string} gstConfig.taxType - 'intra', 'inter', or 'none'
 * @returns {Object} Calculated GST details for the item
 */
function calculateItemGST(item, gstConfig) {
  const {
    isGstRegistered = false,
    gstRegistrationScheme = 'none',
    taxType = 'none',
  } = gstConfig

  const {
    quantity = 1,
    unitPrice = 0,
    gstRate = 0,
    pricingMode = 'inclusive',
  } = item

  const totalPrice = quantity * unitPrice

  // If GST is not applicable (unregistered, composition, or no GST rate)
  if (!isGstRegistered || gstRegistrationScheme === 'composition' || gstRate === 0 || pricingMode === 'none') {
    return {
      basePrice: round2(totalPrice),
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      totalGST: 0,
      totalAmount: round2(totalPrice),
    }
  }

  let basePrice, gstAmount

  if (pricingMode === 'inclusive') {
    // Price includes GST
    // Base = Total / (1 + rate/100)
    basePrice = round2(totalPrice / (1 + gstRate / 100))
    gstAmount = round2(totalPrice - basePrice)
  } else {
    // Price excludes GST
    basePrice = round2(totalPrice)
    gstAmount = round2(totalPrice * (gstRate / 100))
  }

  // Determine CGST/SGST vs IGST based on taxType
  let cgstAmount = 0
  let sgstAmount = 0
  let igstAmount = 0

  if (taxType === 'intra') {
    // Intra-state: CGST + SGST (each half of total GST)
    cgstAmount = round2(gstAmount / 2)
    sgstAmount = round2(gstAmount - cgstAmount) // Ensure sum equals gstAmount
    igstAmount = 0
  } else if (taxType === 'inter') {
    // Inter-state: IGST only
    cgstAmount = 0
    sgstAmount = 0
    igstAmount = gstAmount
  }

  return {
    basePrice,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalGST: cgstAmount + sgstAmount + igstAmount,
    totalAmount: round2(basePrice + cgstAmount + sgstAmount + igstAmount),
  }
}

/**
 * Calculate complete GST bill
 *
 * @param {Object} params - Calculation parameters
 * @param {Array} params.items - Array of line items with {type, itemId, name, quantity, unitPrice, gstRate, pricingMode}
 * @param {Object} params.gstConfig - GST configuration
 * @param {Object} params.gstConfig.isGstRegistered - Is salon GST registered
 * @param {Object} params.gstConfig.gstRegistrationScheme - 'regular' or 'composition'
 * @param {Object} params.gstConfig.taxType - 'intra', 'inter', or 'none'
 * @param {Object} params.discount - Discount info {type: 'percentage'|'flat'|'none', value: number}
 * @returns {Object} Complete bill calculation with GST breakdown
 */
export function calculateGSTBill(params) {
  const {
    items = [],
    gstConfig = {},
    discount = { type: 'none', value: 0 },
  } = params

  const lineItems = []
  let totalTaxableAmount = 0
  let totalCGST = 0
  let totalSGST = 0
  let totalIGST = 0
  let totalGST = 0

  // Calculate each line item
  for (const item of items) {
    const itemCalc = calculateItemGST(item, gstConfig)

    lineItems.push({
      itemId: item.itemId,
      itemModel: item.itemModel,
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      gstRate: item.gstRate || 0,
      pricingMode: item.pricingMode || 'inclusive',
      basePrice: itemCalc.basePrice,
      cgstAmount: itemCalc.cgstAmount,
      sgstAmount: itemCalc.sgstAmount,
      igstAmount: itemCalc.igstAmount,
      totalGST: itemCalc.totalGST,
      totalAmount: itemCalc.totalAmount,
    })

    totalTaxableAmount += itemCalc.basePrice
    totalCGST += itemCalc.cgstAmount
    totalSGST += itemCalc.sgstAmount
    totalIGST += itemCalc.igstAmount
    totalGST += itemCalc.totalGST
  }

  // Round totals
  const taxableAmount = round2(totalTaxableAmount)
  const cgstAmount = round2(totalCGST)
  const sgstAmount = round2(totalSGST)
  const igstAmount = round2(totalIGST)
  const totalTax = round2(totalGST)

  // Calculate subtotal (taxable amount + total GST)
  const subtotal = round2(taxableAmount + totalGST)

  // Apply discount
  let discountAmount = 0
  if (discount.type === 'percentage' && discount.value > 0) {
    discountAmount = round2(subtotal * (discount.value / 100))
  } else if (discount.type === 'flat' && discount.value > 0) {
    discountAmount = round2(Math.min(discount.value, subtotal))
  }

  const grandTotal = round2(subtotal - discountAmount)

  return {
    lineItems,
    taxableAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalGST,
    subtotal,
    discountAmount,
    grandTotal,
  }
}

/**
 * Determine tax type (intra/inter/none) based on supplier and place of supply states
 *
 * @param {string} supplierState - State of the salon (from SalonSettings.businessState)
 * @param {string} placeOfSupplyState - State where supply occurs (customer location)
 * @param {boolean} isGstRegistered - Is salon GST registered
 * @returns {string} 'intra', 'inter', or 'none'
 */
export function determineTaxType(supplierState, placeOfSupplyState, isGstRegistered) {
  if (!isGstRegistered) {
    return 'none'
  }

  if (!supplierState || !placeOfSupplyState) {
    return 'none'
  }

  // Normalize state names for comparison
  const supplier = supplierState.trim().toLowerCase()
  const place = placeOfSupplyState.trim().toLowerCase()

  if (supplier === place) {
    return 'intra'
  }

  return 'inter'
}

/**
 * Validate GSTIN format (15 characters)
 * GSTIN format: 2 digits (state code) + 10 chars (PAN) + 1 char (entity code) + 1 char (Z) + 1 digit (checksum)
 * @param {string} gstin - GSTIN to validate
 * @returns {boolean} Whether GSTIN is valid format
 */
export function isValidGSTIN(gstin) {
  if (!gstin || typeof gstin !== 'string') {
    return false
  }

  const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
  return gstinPattern.test(gstin.trim())
}

export { toPaise, toRupees, round2 }