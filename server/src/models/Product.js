import mongoose from 'mongoose';

// Categorías de componentes de PC soportadas por el catálogo.
export const PRODUCT_CATEGORIES = [
  'cpu',
  'gpu',
  'ram',
  'motherboard',
  'psu',
  'case',
  'storage',
  'cooling',
  'peripheral',
];

// Modelo de documento FLEXIBLE (ver docs/architecture/adr/0001-mongodb-catalogo-flexible.md):
// - Campos comunes a todos los productos: name, brand, category, price, etc.
// - `specs`: objeto libre (Mixed) con los atributos específicos de cada categoría.
//   Ej: una GPU guarda { vram, chipset }, una fuente { watts, certification },
//   una RAM { frequency, latency }. Así una misma colección aloja componentes
//   con atributos muy distintos sin necesidad de tablas/joins por tipo.
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'La marca es obligatoria'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'La categoría es obligatoria'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: 'Categoría inválida: {VALUE}',
      },
    },
    price: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [0, 'El precio no puede ser negativo'],
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'El stock no puede ser negativo'],
    },
    image: {
      type: String,
      trim: true,
      default: 'https://placehold.co/400x300?text=Sin+imagen',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    // Atributos específicos por categoría. Schema.Types.Mixed = objeto flexible.
    specs: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);

export default Product;
