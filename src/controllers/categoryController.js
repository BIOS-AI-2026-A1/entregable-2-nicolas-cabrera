import mongoose from 'mongoose'
import Category from '../models/Category.js'

// GET /api/categories
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find()
    res.status(200).json(categories)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las categorías', error: error.message })
  }
}

// GET /api/categories/:id
export const getCategoryById = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const category = await Category.findById(id)
    if (!category) return res.status(404).json({ message: 'Categoría no encontrada' })
    res.status(200).json(category)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener la categoría', error: error.message })
  }
}

// POST /api/categories
export const createCategory = async (req, res) => {
  const { name, description } = req.body
  if (!name || !name.trim()) {
    return res.status(400).json({ message: 'Faltan campos requeridos: name' })
  }
  try {
    const newCategory = await Category.create({ name, description })
    res.status(201).json(newCategory)
  } catch (error) {
    res.status(400).json({ message: 'Error al crear la categoría', error: error.message })
  }
}

// PUT /api/categories/:id
export const updateCategory = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const updated = await Category.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!updated) return res.status(404).json({ message: 'Categoría no encontrada' })
    res.status(200).json(updated)
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar la categoría', error: error.message })
  }
}

// DELETE /api/categories/:id
export const deleteCategory = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const deleted = await Category.findByIdAndDelete(id)
    if (!deleted) return res.status(404).json({ message: 'Categoría no encontrada' })
    res.status(200).json({ message: 'Categoría eliminada correctamente' })
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar la categoría', error: error.message })
  }
}
