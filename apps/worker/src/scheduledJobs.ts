import { scrapeQueue, logger } from '@crawwl/core';

/**
 * Setup recurring maintenance and monitoring jobs.
 */
export async function setupScheduledJobs() {
  // 1. Hourly Bot-Check
  // Runs against sannysoft to verify stealth engine performance
  const BOT_CHECK_JOB_ID = 'hourly-bot-check';
  
  await scrapeQueue.add('scrape', {
    url: 'https://bot.sannysoft.com',
    formats: ['html'],
    timeout: 60000,
  }, {
    jobId: BOT_CHECK_JOB_ID,
    repeat: {
      pattern: '0 * * * *', // Every hour
    },
    priority: 10, // Low priority
  });

  logger.info({
    message: 'Scheduled Bot-Check job initialized (Hourly)',
    jobId: BOT_CHECK_JOB_ID
  });
}
