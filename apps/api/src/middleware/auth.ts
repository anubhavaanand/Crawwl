import { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';

export const apiKeyAuth = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'] || req.query.api_key;

  if (config.NODE_ENV === 'development' && !config.API_KEY) {
    return next();
  }

  if (!apiKey || apiKey !== config.API_KEY) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid or missing API key',
    });
  }

  next();
};
