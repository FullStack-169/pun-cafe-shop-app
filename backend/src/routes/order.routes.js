import { Router } from 'express';
import {
  createOrderBill,
  getOrderBillById,
  getOrderItemById,
  listOrderBills,
} from '../controllers/order.controller.js';
import { ApiError } from '../middlewares/errorHandler.js';
import {
  isValidObjectId,
  validateListQuery,
  validateOrderPayload,
} from '../middlewares/validateRequest.js';

const router = Router();

router.param('orderListId', (_req, _res, next, id) => {
  if (!isValidObjectId(id)) {
    return next(new ApiError(422, 'Invalid order list id'));
  }
  return next();
});

router.param('orderId', (_req, _res, next, id) => {
  if (!isValidObjectId(id)) {
    return next(new ApiError(422, 'Invalid order item id'));
  }
  return next();
});

router.get('/', validateListQuery, listOrderBills);
router.post('/', validateOrderPayload, createOrderBill);
router.get('/items/:orderId', getOrderItemById);
router.get('/:orderListId', getOrderBillById);

export default router;
