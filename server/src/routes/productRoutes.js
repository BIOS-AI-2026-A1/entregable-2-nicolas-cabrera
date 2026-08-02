import { Router } from 'express';
import {
  getProducts,
  getProductFacets,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';

// Rutas del recurso Product → montadas en /api/products (ver server.js).
const router = Router();

router.get('/', getProducts);
// OJO: /facets va ANTES que /:id. Si no, Express matchea /:id con id="facets".
router.get('/facets', getProductFacets);
router.get('/:id', getProductById);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
