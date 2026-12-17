import SalonSettings from '../models/SalonSettings.js'
import { isValidGSTIN } from '../services/gstCalculator.js'

export async function getGSTSettings(req, res, next) {
  try {
    const settings = await SalonSettings.findOne({ ownerId: req.user.id })

    if (!settings) {
      return res.status(404).json({ message: 'Salon settings not found.' })
    }

    return res.json({
      gstRegistered: settings.gstRegistered || false,
      gstin: settings.gstin || '',
      businessState: settings.businessState || '',
      gstRegistrationScheme: settings.gstRegistrationScheme || 'regular',
      gstEffectiveDate: settings.gstEffectiveDate || null,
      defaultPricingMode: settings.defaultPricingMode || 'inclusive',
    })
  } catch (error) {
    return next(error)
  }
}

export async function updateGSTSettings(req, res, next) {
  const {
    gstRegistered,
    gstin,
    businessState,
    gstRegistrationScheme,
    gstEffectiveDate,
    defaultPricingMode,
  } = req.body ?? {}

  try {
    // Validate GSTIN if provided
    if (gstin && gstin.trim() && !isValidGSTIN(gstin.trim())) {
      return res.status(400).json({ message: 'Invalid GSTIN format.' })
    }

    const settings = await SalonSettings.findOneAndUpdate(
      { ownerId: req.user.id },
      {
        $set: {
          ...(gstRegistered !== undefined && { gstRegistered: Boolean(gstRegistered) }),
          ...(gstin !== undefined && { gstin: gstin.trim() }),
          ...(businessState !== undefined && { businessState: businessState.trim() }),
          ...(gstRegistrationScheme !== undefined && {
            gstRegistrationScheme: gstRegistrationScheme,
          }),
          ...(gstEffectiveDate !== undefined && { gstEffectiveDate }),
          ...(defaultPricingMode !== undefined && { defaultPricingMode }),
        },
      },
      { upsert: true, new: true, runValidators: true },
    )

    return res.json({
      gstRegistered: settings.gstRegistered,
      gstin: settings.gstin,
      businessState: settings.businessState,
      gstRegistrationScheme: settings.gstRegistrationScheme,
      gstEffectiveDate: settings.gstEffectiveDate,
      defaultPricingMode: settings.defaultPricingMode,
    })
  } catch (error) {
    return next(error)
  }
}
