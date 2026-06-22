import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['electronics', 'clothing', 'books', 'other'],
    },
    stock: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
)

export default mongoose.model('Product', productSchema)
