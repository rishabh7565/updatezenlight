import express from 'express';
import loginRoutes from './routes/loginRoutes.js';

// Single-process limits. When deployed behind a proxy, also limit traffic at the edge.
function limitWrites(max, windowMs = 60000) {
  const clients = new Map();
  let reset = Date.now() + windowMs;
  return (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const now = Date.now();
    if (now >= reset) {
      clients.clear();
      reset = now + windowMs;
    }
    const count = clients.get(req.ip) || 0;
    if (count >= max || (!count && clients.size >= 10000)) {
      res.set('Retry-After', String(Math.ceil((reset - now) / 1000)));
      return res.status(429).json({error: 'Too many requests. Please try again later.'});
    }
    clients.set(req.ip, count + 1);
    next();
  };
}

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.set({
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  });
  next();
});
app.use(limitWrites(15));
app.use(express.json({ limit: '4kb' }));
app.use(express.urlencoded({ extended: false, limit: '4kb', parameterLimit: 4 }));
app.use('/login/account', loginRoutes);
app.use((_req, res) => res.status(404).send('Not found'));
app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status === 413) return res.status(413).send('Request too large');
  if (err.status === 400) return res.status(400).send('Invalid request');
  res.status(500).send('Request failed');
});
export default app;
