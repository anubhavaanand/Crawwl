import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const configSchema = z.object({
  // API
  PORT: z.coerce.number().int().default(3000),
  HOST: z.string().default('0.0.0.0'),
  
  // Redis
  REDIS_URL: z.string().default('redis://localhost:6379'),
  
  // Worker
  SCRAPE_CONCURRENCY: z.coerce.number().int().default(5),
  CRAWL_CONCURRENCY: z.coerce.number().int().default(2),
  
  // Logging
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  
  // Security
  API_KEY: z.string().min(1, 'API_KEY is required in production').optional(),
  ADMIN_USER: z.string().default('admin'),
  ADMIN_PASSWORD: z.string().default('admin'),
  
  // Environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export type Config = z.infer<typeof configSchema>;

export const config = configSchema.parse(process.env);
