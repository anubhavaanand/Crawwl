import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../lib/logger.js';

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const correlationId = (req.headers['x-correlation-id'] as string) || uuidv4();
  const startTime = Date.now();

  // Attach to request for use in handlers
  req.headers['x-correlation-id'] = correlationId;

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info({
      message: 'HTTP Request',
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      correlationId,
    });
  });

  next();
};
