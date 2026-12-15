import { ApiError } from '../middlewares/errorHandler.js';
import {
  createId,
  readDatabase,
  timestamp,
  writeDatabase,
} from '../repositories/jsonRepository.js';

function populateItems(database, orderListId) {
  return database.orderItems
    .filter((item) => item.orderList === orderListId)
    .map((item) => ({
      ...item,
      product: database.products.find((product) => product.id === item.product) ?? null,
    }));
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listOrderBills(req, res) {
  const { limit, offset, search } = req.validatedQuery;
  const needle = search.toLowerCase();
  const bills = readDatabase().orderLists
    .filter((bill) => !needle || bill.customerName.toLowerCase().includes(needle))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(offset, offset + limit);

  res.json({ data: bills, pagination: req.validatedQuery });
}

export async function createOrderBill(req, res) {
  const { customerName, orders } = req.validatedBody;
  const database = readDatabase();

  for (const item of orders) {
    if (!database.products.some((product) => product.id === item.product)) {
      throw new ApiError(404, `Product not found: ${item.product}`);
    }
  }

  const now = timestamp();
  const orderList = { id: createId(), customerName, createdAt: now, updatedAt: now };
  database.orderLists.push(orderList);

  const createdItems = orders.map((item) => {
    const product = database.products.find((candidate) => candidate.id === item.product);
    return {
      id: createId(),
      orderList: orderList.id,
      product: product.id,
      price: product.price,
      quantity: item.quantity,
      createdAt: now,
      updatedAt: now,
    };
  });
  database.orderItems.push(...createdItems);
  writeDatabase(database);

  res.status(201).location(`/api/orders/${orderList.id}`).json({
    data: { ...orderList, orders: populateItems(database, orderList.id) },
  });
}

export async function getOrderBillById(req, res) {
  const database = readDatabase();
  const orderList = database.orderLists.find((bill) => bill.id === req.params.orderListId);
  if (!orderList) throw new ApiError(404, 'Order bill not found');

  res.json({
    data: { ...orderList, orders: populateItems(database, orderList.id) },
  });
}

export async function getOrderItemById(req, res) {
  const database = readDatabase();
  const item = database.orderItems.find((candidate) => candidate.id === req.params.orderId);
  if (!item) throw new ApiError(404, 'Order item not found');

  res.json({
    data: {
      ...item,
      product: database.products.find((product) => product.id === item.product) ?? null,
    },
  });
}
