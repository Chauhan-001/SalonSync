import mongoose from 'mongoose'

const staffSchema = new mongoose.Schema(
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
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    role: {
      type: String,
      enum: ['stylist', 'therapist', 'receptionist', 'manager'],
      default: 'stylist',
    },
    active: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
)

staffSchema.index({ ownerId: 1, email: 1 }, { unique: true })

const Staff = mongoose.model('Staff', staffSchema)

export default Staff
