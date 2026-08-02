import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { isDbConnected } from '../config/db.js';
import { seedProducts } from '../data/seedProducts.js';
import {
  buildMongoFilter,
  buildMongoSort,
  computeFacets,
  filterSeedProducts,
  parseProductQuery,
} from '../utils/productQuery.js';

// Controller del recurso Product.
// Cada handler contempla el "modo dual":
//   - Si hay conexión a Mongo (isDbConnected), usa el modelo Mongoose.
//   - Si no, responde con los datos seed en memoria (solo lectura).
// Las operaciones de escritura (crear/editar/borrar) requieren MongoDB.

// Helper: valida que un id tenga formato de ObjectId de Mongo.
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Respuesta uniforme para cuando se intenta escribir sin base de datos.
const requireDb = (res) =>
  res.status(503).json({
    message:
      'Esta operación requiere MongoDB. Definí MONGO_URI en server/.env para habilitar escritura.',
  });

// GET /api/products  → lista el catálogo con filtros, orden y paginación.
//
// Query params (todos opcionales):
//   q, category (CSV), brand (CSV), minPrice, maxPrice,
//   spec[clave]=valor, sort, page, limit
//
// La respuesta mantiene { source, count, data } y suma { total, page, pages }.
// `count` son los items de esta página; `total`, todos los que matchean.
export const getProducts = async (req, res) => {
  try {
    // Se valida ANTES de tocar la base: un query inválido no dispara consulta.
    const parsed = parseProductQuery(req.query);
    if (!parsed.ok) {
      return res.status(400).json({ message: parsed.message });
    }
    const opts = parsed.value;

    if (!isDbConnected()) {
      const { items, total } = filterSeedProducts(seedProducts, opts);
      return res.status(200).json({
        source: 'seed',
        count: items.length,
        total,
        page: opts.page,
        pages: Math.max(1, Math.ceil(total / opts.limit)),
        data: items,
      });
    }

    const filter = buildMongoFilter(opts);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(buildMongoSort(opts.sort))
        .skip((opts.page - 1) * opts.limit)
        .limit(opts.limit),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      source: 'mongodb',
      count: products.length,
      total,
      page: opts.page,
      pages: Math.max(1, Math.ceil(total / opts.limit)),
      data: products,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener los productos', error: error.message });
  }
};

// GET /api/products/facets  → valores disponibles para armar los filtros.
// Devuelve categorías y marcas con conteo, rango de precio y las claves de
// `specs` existentes por categoría. Es lo que hace que el panel de filtros
// muestre VRAM para GPUs y watts para fuentes sin hardcodear nada en el front.
export const getProductFacets = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(200).json({ source: 'seed', data: computeFacets(seedProducts) });
    }

    // `lean()` devuelve objetos planos: alcanza para contar y es más liviano.
    const products = await Product.find().lean();
    return res.status(200).json({ source: 'mongodb', data: computeFacets(products) });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener las facetas', error: error.message });
  }
};

// GET /api/products/:id  → un producto por id.
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const product = seedProducts.find((p) => p.id === id);
      if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
      return res.status(200).json({ source: 'seed', data: product });
    }

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    return res.status(200).json({ source: 'mongodb', data: product });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener el producto', error: error.message });
  }
};

// POST /api/products  → crea un producto (requiere MongoDB).
export const createProduct = async (req, res) => {
  try {
    if (!isDbConnected()) return requireDb(res);

    const { name, brand, category, price, stock, image, description, specs } = req.body;

    // Validación mínima de inputs antes de tocar la base.
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'El nombre es obligatorio' });
    }
    if (!brand || brand.trim() === '') {
      return res.status(400).json({ message: 'La marca es obligatoria' });
    }
    if (price === undefined || Number(price) < 0) {
      return res.status(400).json({ message: 'El precio es obligatorio y no puede ser negativo' });
    }

    const product = await Product.create({
      name,
      brand,
      category,
      price,
      stock,
      image,
      description,
      specs,
    });

    return res.status(201).json({ message: 'Producto creado', data: product });
  } catch (error) {
    // Errores de validación de Mongoose → 400; el resto → 500.
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Datos inválidos', error: error.message });
    }
    return res.status(500).json({ message: 'Error al crear el producto', error: error.message });
  }
};

// PUT /api/products/:id  → actualiza un producto (requiere MongoDB).
export const updateProduct = async (req, res) => {
  try {
    if (!isDbConnected()) return requireDb(res);

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    // Whitelist de campos actualizables (evita mass assignment): solo se
    // toman los campos permitidos que realmente vengan en el body.
    const allowed = ['name', 'brand', 'category', 'price', 'stock', 'image', 'description', 'specs'];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    return res.status(200).json({ message: 'Producto actualizado', data: product });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Datos inválidos', error: error.message });
    }
    return res.status(500).json({ message: 'Error al actualizar el producto', error: error.message });
  }
};

// DELETE /api/products/:id  → elimina un producto (requiere MongoDB).
export const deleteProduct = async (req, res) => {
  try {
    if (!isDbConnected()) return requireDb(res);

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    return res.status(200).json({ message: 'Producto eliminado', data: product });
  } catch (error) {
    return res.status(500).json({ message: 'Error al eliminar el producto', error: error.message });
  }
};
