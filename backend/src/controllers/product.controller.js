import { ApiError } from '../middlewares/errorHandler.js';
import {
  createId,
  readDatabase,
  timestamp,
  writeDatabase,
} from '../repositories/jsonRepository.js';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listProducts(req, res) {
  const { limit, offset, search, filterCategory } = req.validatedQuery;
  const needle = search.toLowerCase();
  let products = readDatabase().products.filter((product) => {
    const matchesCategory = !filterCategory?.length || filterCategory.includes(product.category);
    const matchesSearch = !needle || product.name.toLowerCase().includes(needle) || product.thaiName.includes(search);
    return matchesCategory && matchesSearch;
  });

  products = products
    .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
    .slice(offset, offset + limit);

  res.json({ data: products, pagination: req.validatedQuery });
}

export async function getProductByName(req, res) {
  const product = readDatabase().products.find((item) => item.name === req.params.name.trim());
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ data: product });
}

export async function createProduct(req, res) {
  const database = readDatabase();
  if (database.products.some((item) => item.name === req.validatedBody.name)) {
    throw new ApiError(409, 'Product name already exists');
  }

  const now = timestamp();
  const product = { id: createId(), ...req.validatedBody, createdAt: now, updatedAt: now };
  database.products.push(product);
  writeDatabase(database);
  res.status(201).location(`/api/products/${encodeURIComponent(product.name)}`).json({ data: product });
}

export async function updateProductByName(req, res) {
  const database = readDatabase();
  const product = database.products.find((item) => item.name === req.params.name.trim());
  if (!product) throw new ApiError(404, 'Product not found');

  Object.assign(product, req.validatedBody, { updatedAt: timestamp() });
  writeDatabase(database);
  res.json({ data: product });
}

export async function deleteProductByName(req, res) {
  const database = readDatabase();
  const index = database.products.findIndex((item) => item.name === req.params.name.trim());
  if (index === -1) throw new ApiError(404, 'Product not found');

  database.products.splice(index, 1);
  writeDatabase(database);
  res.status(204).end();
}
