import { Request, Response, NextFunction } from 'express';
import { redisConnection, logger } from '@crawwl/core';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
}

export const rateLimit = (options: RateLimitOptions) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const key = `rate-limit:${ip}`;

    try {
      const current = await redisConnection.incr(key);
      
      if (current === 1) {
        await redisConnection.expire(key, Math.floor(options.windowMs / 1000));
      }

      if (current > options.max) {
        logger.warn({
          message: 'Rate limit exceeded',
          ip,
          path: req.path
        });

        return res.status(429).json({
          code: 'TOO_MANY_REQUESTS',
          message: options.message || 'Too many requests, please try again later.',
          retryAfter: await redisConnection.ttl(key)
        });
      }

      next();
    } catch (error: any) {
      logger.error({
        message: 'Rate limit middleware error',
        error: error.message
      });
      // Continue even if rate limit fails to not block users on Redis issues
      next();
    }
  };
};
