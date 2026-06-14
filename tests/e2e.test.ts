import { vi } from 'vitest';

// Mock ioredis before anything else
vi.mock('ioredis', () => {
  class RedisMock {
    on = vi.fn();
    quit = vi.fn().mockResolvedValue('OK');
    get = vi.fn().mockResolvedValue(null);
    set = vi.fn().mockResolvedValue('OK');
    del = vi.fn().mockResolvedValue(1);
    incr = vi.fn().mockResolvedValue(1);
    pexpire = vi.fn().mockResolvedValue(1);
    sismember = vi.fn().mockResolvedValue(0);
    sadd = vi.fn().mockResolvedValue(1);
    scard = vi.fn().mockResolvedValue(0);
    expire = vi.fn().mockResolvedValue(1);
    pipeline = vi.fn().mockReturnValue({
      setbit: vi.fn().mockReturnThis(),
      expire: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue([]),
    });
    getbit = vi.fn().mockResolvedValue(0);
    setbit = vi.fn().mockResolvedValue(0);
  }

  return {
    default: RedisMock,
    Redis: RedisMock,
  };
});

// Mock bullmq
vi.mock('bullmq', () => {
  class QueueMock {
    add = vi.fn().mockResolvedValue({ id: 'test-job-id' });
    getJob = vi.fn();
    on = vi.fn();
  }
  class WorkerMock {
    on = vi.fn();
    close = vi.fn().mockResolvedValue(undefined);
  }
  return {
    Queue: QueueMock,
    Worker: WorkerMock,
    Job: vi.fn(),
  };
});

// Mock dependencies
vi.mock('@crawwl/core', () => ({
  scrapeQueue: {
    add: vi.fn().mockResolvedValue({ id: 'test-job-id' }),
    getJob: vi.fn(),
  },
  crawlQueue: {
    add: vi.fn().mockResolvedValue({ id: 'test-crawl-id' }),
  },
  dlq: {
    add: vi.fn().mockResolvedValue({ id: 'test-dlq-id' }),
  },
  getJobResult: vi.fn(),
  initJobInDb: vi.fn().mockResolvedValue({}),
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
  SCRAPE_QUEUE_NAME: 'scrape-jobs',
  CRAWL_QUEUE_NAME: 'crawl-jobs',
  DLQ_NAME: 'failed-jobs',
  redisConnection: {
    on: vi.fn(),
    quit: vi.fn(),
  },
  DomainCircuitBreaker: {
    getDomain: vi.fn().mockReturnValue('example.com'),
    isOpen: vi.fn().mockResolvedValue(false),
    recordSuccess: vi.fn().mockResolvedValue(true),
    recordFailure: vi.fn().mockResolvedValue(false),
  }
}));

import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import { v1Router } from '../apps/api/src/routes/v1.js';
import { apiKeyAuth } from '../apps/api/src/middleware/auth.js';
import { errorHandler } from '../apps/api/src/middleware/errorHandler.js';

vi.mock('@crawwl/database', () => ({
  db: {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue([]),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockResolvedValue({}),
  },
  crawls: {},
}));

vi.mock('@crawwl/scraper', () => ({
  ScrapeOptionsSchema: {
    parse: (data: any) => data,
  },
}));

vi.mock('@crawwl/crawler', () => ({
  CrawlOptionsSchema: {
    parse: (data: any) => data,
  },
}));

// Mock config
vi.mock('../apps/api/src/config.js', () => ({
  config: {
    API_KEY: 'test-api-key',
    NODE_ENV: 'test',
  },
}));

// Mock validate middleware (simplified)
vi.mock('../apps/api/src/middleware/validate.js', () => ({
  validateRequest: () => (req: any, res: any, next: any) => next(),
}));

describe('E2E API Flow', () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/v1', apiKeyAuth, v1Router);
    app.use(errorHandler);
    vi.clearAllMocks();
  });

  it('should reject requests without API key', async () => {
    const response = await request(app)
      .post('/v1/scrape')
      .send({ url: 'https://example.com' });

    expect(response.status).toBe(401);
    expect(response.body.error).toContain('Unauthorized');
  });

  it('should accept scrape jobs with valid API key', async () => {
    const response = await request(app)
      .post('/v1/scrape')
      .set('x-api-key', 'test-api-key')
      .send({ 
        url: 'https://example.com',
        formats: ['markdown']
      });

    expect(response.status).toBe(202);
    expect(response.body.success).toBe(true);
    expect(response.body.jobId).toBeDefined();
  });

  it('should return 404 for non-existent jobs', async () => {
    const response = await request(app)
      .get('/v1/jobs/missing-id')
      .set('x-api-key', 'test-api-key');

    expect(response.status).toBe(404);
  });
});
