import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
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
    sku: {
      type: String,
      trim: true,
      maxlength: 50,
      default: '',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
    // GST fields
    hsnCode: {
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

productSchema.index({ ownerId: 1, name: 1 }, { unique: true })

const Product = mongoose.model('Product', productSchema)

export default Product
