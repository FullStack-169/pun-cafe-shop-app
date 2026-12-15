import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { attachRequestContext } from './middlewares/requestContext.js';
import { globalErrorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';

export function buildApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(attachRequestContext);
  app.use(
    cors({
      origin: (origin, callback) => {
        const isAllowed = !origin || env.allowedOrigins.includes(origin);
        callback(null, isAllowed);
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'lanna-brew-coffee-app' });
  });

  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}
