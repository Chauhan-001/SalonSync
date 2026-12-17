import mongoose from 'mongoose'

const customerProfileSchema = new mongoose.Schema(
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
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    visits: {
      type: Number,
      default: 0,
      min: 0,
    },
    spent: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastVisit: {
      type: String,
      default: '',
    },
  },
  { timestamps: true },
)

customerProfileSchema.index({ ownerId: 1, email: 1 }, { unique: true })

const CustomerProfile = mongoose.model('CustomerProfile', customerProfileSchema)

export default CustomerProfile
