import { Router } from 'express';
import {
  createProduct,
  deleteProductByName,
  getProductByName,
  listProducts,
  updateProductByName,
} from '../controllers/product.controller.js';
import { ApiError } from '../middlewares/errorHandler.js';
import { validateListQuery, validateProductPayload } from '../middlewares/validateRequest.js';

const router = Router();

router.param('name', (_req, _res, next, name) => {
  if (typeof name !== 'string' || name.trim() === '') {
    return next(new ApiError(422, 'Product name must not be empty'));
  }
  return next();
});

router.get('/', validateListQuery, listProducts);
router.post('/', validateProductPayload({ partial: false }), createProduct);
router.get('/:name', getProductByName);
router.patch('/:name', validateProductPayload({ partial: true }), updateProductByName);
router.delete('/:name', deleteProductByName);

export default router;
