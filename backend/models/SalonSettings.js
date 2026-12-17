import mongoose from 'mongoose'

const salonSettingsSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    salonName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: 'My Salon',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    openingTime: {
      type: String,
      default: '09:00',
    },
    closingTime: {
      type: String,
      default: '20:00',
    },
    slotInterval: {
      type: Number,
      enum: [30, 60, 90],
      default: 60,
    },
    openDays: [{
      type: String,
      enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    }],
    closedDates: [{
      type: String,
      match: /^\d{4}-\d{2}-\d{2}$/,
    }],
    blockedTimes: [{
      type: String,
      match: /^\d{2}:\d{2}$/,
    }],
    timeSlots: [{
      type: String,
      match: /^\d{2}:\d{2}$/,
    }],
    // GST configuration
    gstRegistered: {
      type: Boolean,
      default: false,
    },
    gstin: {
      type: String,
      trim: true,
      maxlength: 15,
      default: '',
    },
    businessState: {
      type: String,
      trim: true,
      maxlength: 50,
      default: '',
    },
    gstRegistrationScheme: {
      type: String,
      enum: ['regular', 'composition'],
      default: 'regular',
    },
    gstEffectiveDate: {
      type: Date,
      default: null,
    },
    defaultPricingMode: {
      type: String,
      enum: ['inclusive', 'exclusive', 'none'],
      default: 'inclusive',
    },
  },
  { timestamps: true },
)

const SalonSettings = mongoose.model('SalonSettings', salonSettingsSchema)

export default SalonSettings
