import dotenv from 'dotenv';
import { Worker, Job } from 'bullmq';
import { SCRAPE_QUEUE_NAME, CRAWL_QUEUE_NAME, redisConnection, saveJobResult, logger, DomainCircuitBreaker } from '@crawwl/core';
import { ScraperRunner, ScrapeOptions } from '@crawwl/scraper';
import { CrawlerService, CrawlJobData } from '@crawwl/crawler';
import { setupGracefulShutdown } from './gracefulShutdown.js';
import { setupDLQWorker, moveToDLQ } from './deadLetterQueue.js';
import { setupScheduledJobs } from './scheduledJobs.js';

dotenv.config();

const scraperRunner = new ScraperRunner();
const crawlerService = new CrawlerService();

// Initialize scheduled jobs
setupScheduledJobs().catch(err => {
  logger.error({
    message: 'Failed to setup scheduled jobs',
    error: err.message
  });
});

// Scrape Worker
const scrapeWorker = new Worker(
  SCRAPE_QUEUE_NAME,
  async (job: Job<ScrapeOptions>) => {
    const domain = DomainCircuitBreaker.getDomain(job.data.url);
    
    if (await DomainCircuitBreaker.isOpen(domain)) {
      logger.warn({
        message: `Circuit is open for ${domain}. Skipping job ${job.id}`,
        jobId: job.id,
        domain
      });
      throw new Error(`Circuit is open for ${domain}`);
    }

    logger.info({
      message: `Processing scrape job ${job.id} for ${job.data.url}`,
      jobId: job.id,
      url: job.data.url
    });
    
    try {
      const result = await scraperRunner.run(job.data);
      await saveJobResult(job.id!, result);

      if (result.success) {
        await DomainCircuitBreaker.recordSuccess(domain);
        logger.info({
          message: `Scrape job ${job.id} succeeded`,
          jobId: job.id
        });
        return result;
      } else {
        // Record failure in circuit breaker if it's a transient-like error (403, 429, timeout)
        if (result.statusCode === 403 || result.statusCode === 429 || !result.statusCode) {
          await DomainCircuitBreaker.recordFailure(domain);
        }

        logger.error({
          message: `Scrape job ${job.id} failed: ${result.error}`,
          jobId: job.id,
          error: result.error
        });
        throw new Error(result.error || 'Scrape failed');
      }
    } catch (error: any) {
      logger.error({
        message: `Error processing scrape job ${job.id}: ${error.message}`,
        jobId: job.id,
        error: error.message
      });
      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: parseInt(process.env.SCRAPE_CONCURRENCY || '5'),
  }
);

// Crawl Worker
const crawlWorker = new Worker(
  CRAWL_QUEUE_NAME,
  async (job: Job<CrawlJobData>) => {
    const domain = DomainCircuitBreaker.getDomain(job.data.url);

    if (await DomainCircuitBreaker.isOpen(domain)) {
      logger.warn({
        message: `Circuit is open for ${domain}. Skipping crawl job ${job.id}`,
        jobId: job.id,
        domain
      });
      throw new Error(`Circuit is open for ${domain}`);
    }

    logger.info({
      message: `Processing crawl job ${job.id} for ${job.data.url} (Depth: ${job.data.depth})`,
      jobId: job.id,
      url: job.data.url,
      depth: job.data.depth
    });
    
    try {
      await crawlerService.processJob(job);
      await DomainCircuitBreaker.recordSuccess(domain);
      logger.info({
        message: `Crawl job ${job.id} completed`,
        jobId: job.id
      });
    } catch (error: any) {
      await DomainCircuitBreaker.recordFailure(domain);
      logger.error({
        message: `Error processing crawl job ${job.id}: ${error.message}`,
        jobId: job.id,
        error: error.message
      });
      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: parseInt(process.env.CRAWL_CONCURRENCY || '2'),
  }
);


// DLQ Worker
const dlqWorker = setupDLQWorker();

// Listen for global worker events
scrapeWorker.on('failed', async (job, err) => {
  logger.warn({
    message: 'Scrape job failed permanently',
    jobId: job?.id,
    error: err.message
  });
  if (job) {
    await moveToDLQ(job, err, SCRAPE_QUEUE_NAME);
  }
});

crawlWorker.on('failed', async (job, err) => {
  logger.warn({
    message: 'Crawl job failed permanently',
    jobId: job?.id,
    error: err.message
  });
  if (job) {
    await moveToDLQ(job, err, CRAWL_QUEUE_NAME);
  }
});

// Setup Graceful Shutdown
setupGracefulShutdown([scrapeWorker, crawlWorker, dlqWorker]);

logger.info('Crawwl Workers started and listening for scrape/crawl jobs...');
