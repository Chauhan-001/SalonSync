import mongoose from 'mongoose'

const serviceSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 15,
      max: 600,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    active: {
      type: Boolean,
      default: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: '',
    },
    videoUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: '',
    },
    // GST fields
    sacCode: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    gstRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    pricingMode: {
      type: String,
      enum: ['inclusive', 'exclusive', 'none'],
      default: 'inclusive',
    },
  },
  { timestamps: true },
)

const Service = mongoose.model('Service', serviceSchema)

export default Service
