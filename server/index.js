import { config } from './config.js';
import { connectDatabase } from './models.js';
import app from './app.js';

await connectDatabase(config.mongoUri);
const server = app.listen(config.port, '127.0.0.1', () =>
  console.log(
    `Dearly API: http://127.0.0.1:${config.port} · MongoDB connected · ${config.storage} media`,
  ),
);
for (const signal of ['SIGTERM', 'SIGINT'])
  process.on(signal, () => server.close(() => process.exit(0)));
