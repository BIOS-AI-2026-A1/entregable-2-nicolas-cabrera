import mongoose from 'mongoose';
import Brand from '../models/Brand.js';
import { isDbConnected } from '../config/db.js';

// Controller del recurso Brand (generado con la skill scaffold-product-endpoint).
// Sigue las convenciones del proyecto: try/catch por handler, validación de inputs
// y de ObjectId, códigos HTTP correctos. Las escrituras requieren MongoDB.

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const requireDb = (res) =>
  res.status(503).json({
    message: 'Esta operación requiere MongoDB. Definí MONGO_URI en server/.env.',
  });

// GET /api/brands
export const getBrands = async (req, res) => {
  try {
    if (!isDbConnected()) {
      // En modo seed no hay marcas persistidas: devolvemos lista vacía, no error.
      return res.status(200).json({ source: 'seed', count: 0, data: [] });
    }
    const brands = await Brand.find().sort({ name: 1 });
    return res.status(200).json({ source: 'mongodb', count: brands.length, data: brands });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener las marcas', error: error.message });
  }
};

// GET /api/brands/:id
export const getBrandById = async (req, res) => {
  try {
    // En modo seed no hay marcas persistidas: cualquier id es "no encontrado".
    // Consistente con getBrands (lectura); requireDb se reserva para escrituras.
    if (!isDbConnected()) {
      return res.status(404).json({ message: 'Marca no encontrada' });
    }

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const brand = await Brand.findById(id);
    if (!brand) return res.status(404).json({ message: 'Marca no encontrada' });
    return res.status(200).json({ source: 'mongodb', data: brand });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener la marca', error: error.message });
  }
};

// POST /api/brands
export const createBrand = async (req, res) => {
  try {
    if (!isDbConnected()) return requireDb(res);

    const { name, country, website } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'El nombre de la marca es obligatorio' });
    }

    const brand = await Brand.create({ name, country, website });
    return res.status(201).json({ message: 'Marca creada', data: brand });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Datos inválidos', error: error.message });
    }
    // Índice único duplicado.
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Ya existe una marca con ese nombre' });
    }
    return res.status(500).json({ message: 'Error al crear la marca', error: error.message });
  }
};

// PUT /api/brands/:id
export const updateBrand = async (req, res) => {
  try {
    if (!isDbConnected()) return requireDb(res);

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    // Whitelist de campos actualizables (evita mass assignment): solo se
    // toman los campos permitidos que realmente vengan en el body.
    const allowed = ['name', 'country', 'website'];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const brand = await Brand.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!brand) return res.status(404).json({ message: 'Marca no encontrada' });
    return res.status(200).json({ message: 'Marca actualizada', data: brand });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Datos inválidos', error: error.message });
    }
    return res.status(500).json({ message: 'Error al actualizar la marca', error: error.message });
  }
};

// DELETE /api/brands/:id
export const deleteBrand = async (req, res) => {
  try {
    if (!isDbConnected()) return requireDb(res);

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const brand = await Brand.findByIdAndDelete(id);
    if (!brand) return res.status(404).json({ message: 'Marca no encontrada' });
    return res.status(200).json({ message: 'Marca eliminada', data: brand });
  } catch (error) {
    return res.status(500).json({ message: 'Error al eliminar la marca', error: error.message });
  }
};
