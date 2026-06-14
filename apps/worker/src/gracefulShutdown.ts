import { Worker } from 'bullmq';
import { logger } from '@crawwl/core';

export function setupGracefulShutdown(workers: Worker[]) {
  const signals = ['SIGTERM', 'SIGINT'];

  signals.forEach(signal => {
    process.on(signal, async () => {
      logger.info({
        message: `Received ${signal}, gracefully shutting down workers...`,
      });

      try {
        // Close all workers. Passing 'true' waits for currently processing jobs.
        await Promise.all(workers.map(w => w.close()));
        
        logger.info({
          message: 'All workers closed gracefully',
        });

        process.exit(0);
      } catch (error: any) {
        logger.error({
          message: 'Error during graceful shutdown',
          error: error.message,
        });
        process.exit(1);
      }
    });
  });
}
