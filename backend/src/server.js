import { buildApp } from './app.js';
import { env } from './config/env.js';

const app = buildApp();
app.listen(env.port, () => {
  console.log(`Server listening on http://localhost:${env.port}`);
});
