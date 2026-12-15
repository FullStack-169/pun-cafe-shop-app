import { PRODUCT_CATEGORIES } from '../models/product.model.js';
import { ApiError } from './errorHandler.js';

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidPrice(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function isValidObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_REGEX.test(value);
}

export function validateListQuery(req, _res, next) {
  const { limit = '20', offset = '0', search = '', filterCategory } = req.query;

  if (
    typeof limit !== 'string' ||
    typeof offset !== 'string' ||
    typeof search !== 'string' ||
    (filterCategory !== undefined && typeof filterCategory !== 'string')
  ) {
    return next(new ApiError(422, 'Query parameters must be strings'));
  }

  if (!/^\d+$/.test(limit) || !/^\d+$/.test(offset)) {
    return next(new ApiError(422, 'limit and offset must be non-negative integers'));
  }

  const parsedLimit = Number(limit);
  const parsedOffset = Number(offset);
  if (parsedLimit < 1 || parsedLimit > 100 || !Number.isSafeInteger(parsedOffset)) {
    return next(new ApiError(422, 'limit must be between 1 and 100 and offset >= 0'));
  }

  let parsedCategories;
  if (filterCategory !== undefined && filterCategory.trim() !== '') {
    parsedCategories = filterCategory.split(',').map((item) => item.trim());
    if (parsedCategories.some((cat) => !PRODUCT_CATEGORIES.includes(cat))) {
      return next(new ApiError(422, 'Unknown product category'));
    }
  }

  req.validatedQuery = {
    limit: parsedLimit,
    offset: parsedOffset,
    search: search.trim(),
    filterCategory: parsedCategories,
  };
  return next();
}

export function validateProductPayload({ partial = false } = {}) {
  return (req, _res, next) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return next(new ApiError(422, 'Invalid product fields'));
    }

    const validators = {
      name: isNonEmptyString,
      thaiName: isNonEmptyString,
      description: isNonEmptyString,
      category: (val) => isNonEmptyString(val) && PRODUCT_CATEGORIES.includes(val.trim()),
      price: isValidPrice,
    };

    const keys = Object.keys(body);
    const allowedKeys = Object.keys(validators);

    if (keys.length === 0 || keys.some((key) => !allowedKeys.includes(key))) {
      return next(new ApiError(422, 'Invalid product fields'));
    }
    if (!partial && allowedKeys.some((key) => !keys.includes(key))) {
      return next(new ApiError(422, 'Missing required product fields'));
    }

    const sanitized = {};
    for (const key of keys) {
      if (!validators[key](body[key])) {
        return next(new ApiError(422, `Invalid value for field: ${key}`));
      }
      sanitized[key] = typeof body[key] === 'string' ? body[key].trim() : body[key];
    }

    req.validatedBody = sanitized;
    return next();
  };
}

export function validateOrderPayload(req, _res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new ApiError(422, 'Invalid order fields'));
  }

  const { customerName, orders } = body;
  if (!isNonEmptyString(customerName) || !Array.isArray(orders) || orders.length === 0) {
    return next(new ApiError(422, 'customerName and non-empty orders array are required'));
  }

  const sanitizedOrders = [];
  for (const item of orders) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return next(new ApiError(422, 'Invalid order item format'));
    }
    const { product, quantity } = item;
    if (!isValidObjectId(product) || !Number.isInteger(quantity) || quantity < 1) {
      return next(new ApiError(422, 'Each order item requires valid product id and integer quantity >= 1'));
    }
    sanitizedOrders.push({ product, quantity });
  }

  req.validatedBody = {
    customerName: customerName.trim(),
    orders: sanitizedOrders,
  };
  return next();
}
