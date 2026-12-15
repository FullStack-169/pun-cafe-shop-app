import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not configured. Check your backend/.env file.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri);
  console.log('Connected to MongoDB');
}
