import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { get, initSchema, ensureMigrations } from './db/index.js';
import { seedAll } from './db/seed.js';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { accountRouter } from './routes/account.js';
import { adminRouter } from './routes/admin.js';
import { quantumRouter } from './routes/quantum.js';
import { errorHandler } from './middleware/errors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  // bootstrap schema + seed on first run
  const hasTables = get<{ n: number }>("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name='products'");
  if (!hasTables || hasTables.n === 0) {
    initSchema();
    const counts = seedAll();
    console.log('[truthscan] database seeded:', counts);
  }
  ensureMigrations();

  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/api', authRouter);
  app.use('/api', publicRouter);
  app.use('/api', accountRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/quantum', quantumRouter);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'truthscan-api', time: new Date().toISOString() });
  });

  // serve built web app when present (single-origin production mode)
  const webDist = path.join(__dirname, '..', '..', 'web', 'dist');
  if (fs.existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(webDist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}

const PORT = Number(process.env.PORT ?? 8080);
const isMain = process.argv[1] && (process.argv[1].endsWith('index.ts') || process.argv[1].endsWith('index.js'));
if (isMain) {
  const app = createApp();
  app.listen(PORT, '0.0.0.0', () => console.log(`[truthscan] API + web listening on http://0.0.0.0:${PORT}`));
}
