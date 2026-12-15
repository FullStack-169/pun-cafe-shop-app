import { sampleProducts } from '../data/sampleProducts.js';
import {
  createId,
  readDatabase,
  timestamp,
  writeDatabase,
} from '../src/repositories/jsonRepository.js';

const database = readDatabase();

for (const item of sampleProducts) {
  if (!database.products.some((product) => product.name === item.name)) {
    const now = timestamp();
    database.products.push({ id: createId(), ...item, createdAt: now, updatedAt: now });
  }
}

writeDatabase(database);
console.log(`Seed complete. Total products in database: ${database.products.length}`);
