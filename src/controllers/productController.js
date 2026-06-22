import mongoose from 'mongoose'
import Product from '../models/Product.js'

// GET /api/products
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
    res.status(200).json(products)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los productos', error: error.message })
  }
}

// GET /api/products/:id
export const getProductById = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const product = await Product.findById(id)
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' })
    res.status(200).json(product)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener el producto', error: error.message })
  }
}

// POST /api/products
export const createProduct = async (req, res) => {
  const { name, description, price, image, category, stock } = req.body
  if (!name || !name.trim() || price === undefined || !image || !category) {
    return res.status(400).json({ message: 'Faltan campos requeridos: name, price, image, category' })
  }
  try {
    const newProduct = await Product.create({ name, description, price, image, category, stock })
    res.status(201).json(newProduct)
  } catch (error) {
    res.status(400).json({ message: 'Error al crear el producto', error: error.message })
  }
}

// PUT /api/products/:id
export const updateProduct = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const updated = await Product.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!updated) return res.status(404).json({ message: 'Producto no encontrado' })
    res.status(200).json(updated)
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar el producto', error: error.message })
  }
}

// DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const deleted = await Product.findByIdAndDelete(id)
    if (!deleted) return res.status(404).json({ message: 'Producto no encontrado' })
    res.status(200).json({ message: 'Producto eliminado correctamente' })
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar el producto', error: error.message })
  }
}
