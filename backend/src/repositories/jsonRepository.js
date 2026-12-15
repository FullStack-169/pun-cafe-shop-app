import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
export const databaseFile = path.resolve(moduleDirectory, '../../data/database.json');

function createEmptyDatabase() {
  return { products: [], orderLists: [], orderItems: [] };
}

export function readDatabase() {
  if (!fs.existsSync(databaseFile)) {
    return createEmptyDatabase();
  }

  try {
    return JSON.parse(fs.readFileSync(databaseFile, 'utf8'));
  } catch {
    throw new Error(`Could not read JSON database: ${databaseFile}`);
  }
}

export function writeDatabase(database) {
  fs.mkdirSync(path.dirname(databaseFile), { recursive: true });
  fs.writeFileSync(databaseFile, `${JSON.stringify(database, null, 2)}\n`, 'utf8');
}

export function createId() {
  return crypto.randomBytes(12).toString('hex');
}

export function timestamp() {
  return new Date().toISOString();
}

export function getProduct(id) {
  return readDatabase().products.find((product) => product.id === id);
}
