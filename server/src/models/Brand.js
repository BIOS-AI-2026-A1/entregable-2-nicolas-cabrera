import mongoose from 'mongoose';

// Modelo Brand (marca de los componentes: AMD, Intel, NVIDIA, Corsair, etc.).
// Generado siguiendo la skill scaffold-product-endpoint.
const brandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre de la marca es obligatorio'],
      unique: true,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
      default: '',
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

const Brand = mongoose.model('Brand', brandSchema);

export default Brand;
