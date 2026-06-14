import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { logger } from './lib/logger.js';
import { config } from './config.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { rateLimit } from './middleware/rateLimit.js';
import { v1Router } from './routes/v1.js';
import { adminRouter } from './routes/admin.js';
import promBundle from 'express-prom-bundle';

const metricsMiddleware = promBundle({
  includeMethod: true,
  includePath: true,
  includeStatusCode: true,
  includeUp: true,
  customLabels: { project_name: 'crawwl' },
  promClient: {
    collectDefaultMetrics: {},
  },
});

import { apiKeyAuth } from './middleware/auth.js';

const app = express();
const port = config.PORT;

app.use(metricsMiddleware as any);
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for Bull Board (it uses inline scripts)
}));
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(requestLogger);

// Rate limiting: 100 requests per 15 minutes
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again after 15 minutes'
}));

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'crawwl-api',
    environment: config.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// Admin Routes (Bull Board) with Basic Auth
app.use('/v1/admin/queues', (req, res, next) => {
  const auth = { user: config.ADMIN_USER, password: config.ADMIN_PASSWORD };
  const b64auth = (req.headers.authorization || '').split(' ')[1] || '';
  const [user, password] = Buffer.from(b64auth, 'base64').toString().split(':');

  if (user && password && user === auth.user && password === auth.password) {
    return next();
  }

  res.set('WWW-Authenticate', 'Basic realm="Crawwl Admin"');
  res.status(401).send('Authentication required');
}, adminRouter);

// V1 Routes
app.use('/v1', apiKeyAuth, v1Router);

// Error handling must be last
app.use(errorHandler);

app.listen(port, config.HOST, () => {
  logger.info({
    message: 'Crawwl API server started',
    host: config.HOST,
    port,
    environment: config.NODE_ENV,
  });
});
