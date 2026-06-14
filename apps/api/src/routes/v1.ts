import { Router } from 'express';
import { ScrapeOptionsSchema } from '@crawwl/scraper';
import { CrawlOptionsSchema } from '@crawwl/crawler';
import { scrapeQueue, crawlQueue, getJobResult, initJobInDb, logger } from '@crawwl/core';
import { v4 as uuidv4 } from 'uuid';
import { validateRequest } from '../middleware/validate.js';

export const v1Router = Router();

v1Router.post('/scrape', validateRequest(ScrapeOptionsSchema), async (req, res, next) => {
  try {
    const options = req.body;
    const jobId = uuidv4();
    const correlationId = req.headers['x-correlation-id'];
    
    logger.info({
      message: `Adding scrape job ${jobId} for ${options.url}`,
      jobId,
      url: options.url,
      correlationId
    });
    
    // Initialize record in Postgres
    await initJobInDb(jobId, options.url);
    
    await scrapeQueue.add('scrape', options, { jobId });

    res.status(202).json({ 
      success: true, 
      message: 'Scrape job received',
      jobId 
    });
  } catch (error) {
    next(error);
  }
});

v1Router.get('/jobs/:jobId', async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const result = await getJobResult(jobId);

    if (!result) {
      const job = await scrapeQueue.getJob(jobId);
      if (job) {
        return res.json({ status: 'pending' });
      }
      return res.status(404).json({ success: false, error: 'Job not found' });
    }

    res.json({ status: 'completed', data: result });
  } catch (error) {
    next(error);
  }
});

v1Router.put('/jobs/:jobId/retry', async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await scrapeQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({ success: false, error: 'Job not found' });
    }

    const state = await job.getState();
    if (state !== 'failed') {
      return res.status(400).json({ success: false, error: `Job is in ${state} state, only failed jobs can be retried` });
    }

    await job.retry();
    res.json({ success: true, message: 'Job retry triggered' });
  } catch (error) {
    next(error);
  }
});

v1Router.delete('/jobs/:jobId', async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await scrapeQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({ success: false, error: 'Job not found' });
    }

    await job.remove();
    res.json({ success: true, message: 'Job removed from queue' });
  } catch (error) {
    next(error);
  }
});

v1Router.get('/crawls/:crawlId/stats', async (req, res, next) => {
  try {
    const { crawlId } = req.params;
    const { db, crawls } = await import('@crawwl/database');
    const { eq } = await import('drizzle-orm');

    const result = await db.select().from(crawls).where(eq(crawls.id, crawlId)).limit(1);

    if (result.length === 0) {
      return res.status(404).json({ success: false, error: 'Crawl not found' });
    }

    const crawl = result[0];
    res.json({
      success: true,
      data: {
        id: crawl.id,
        baseUrl: crawl.baseUrl,
        status: crawl.status,
        pagesCrawled: crawl.pagesCrawled,
        maxDepth: crawl.maxDepth,
        limit: crawl.limit,
        createdAt: crawl.createdAt,
        updatedAt: crawl.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
});

v1Router.post('/crawl', validateRequest(CrawlOptionsSchema), async (req, res, next) => {
  try {
    const options = req.body;
    const crawlId = uuidv4();
    const correlationId = req.headers['x-correlation-id'];
    
    logger.info({
      message: `Starting crawl ${crawlId} for ${options.url}`,
      crawlId,
      url: options.url,
      correlationId
    });

    // 1. Initialize crawl in Postgres
    const { db, crawls } = await import('@crawwl/database');
    await db.insert(crawls).values({
      id: crawlId,
      baseUrl: options.url,
      maxDepth: options.maxDepth,
      limit: options.limit,
      status: 'active',
    });
    
    // 2. Add seed job to queue
    await crawlQueue.add('crawl', {
      url: options.url,
      depth: 0,
      crawlId,
      options
    }, { jobId: `${crawlId}-seed` });

    res.status(202).json({ 
      success: true, 
      message: 'Crawl started',
      crawlId 
    });
  } catch (error) {
    next(error);
  }
});
