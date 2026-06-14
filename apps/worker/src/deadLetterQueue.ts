import { Worker, Job } from 'bullmq';
import { redisConnection, logger, dlq, DLQ_NAME } from '@crawwl/core';

/**
 * Setup a worker for the DLQ if you want to automatically process/notify about failures.
 * For now, we'll just log and store them.
 */
export function setupDLQWorker() {
  const worker = new Worker(
    DLQ_NAME,
    async (job: Job) => {
      logger.warn({
        message: 'Processing job from Dead Letter Queue',
        jobId: job.id,
        originalJobId: job.data.originalJobId,
        queue: job.data.queue,
        error: job.data.error,
        data: job.data.originalData
      });

      // Future enhancement: Send alerts to Slack/Discord/Email
    },
    { 
      connection: redisConnection,
      concurrency: 1 
    }
  );

  worker.on('error', (err) => {
    logger.error({
      message: 'DLQ Worker Error',
      error: err.message
    });
  });

  return worker;
}

/**
 * Move a failed job to the DLQ.
 */
export async function moveToDLQ(job: Job, error: Error, queueName: string) {
  try {
    await dlq.add(`failed-${queueName}`, {
      originalJobId: job.id,
      queue: queueName,
      error: error.message,
      originalData: job.data,
      failedAt: new Date().toISOString(),
    }, {
      jobId: `dlq-${job.id}-${Date.now()}`
    });
    
    logger.info({
      message: `Job ${job.id} moved to DLQ`,
      jobId: job.id,
      queue: queueName
    });
  } catch (err: any) {
    logger.error({
      message: `Failed to move job ${job.id} to DLQ`,
      jobId: job.id,
      error: err.message
    });
  }
}
