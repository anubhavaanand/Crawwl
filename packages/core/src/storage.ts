import { redisConnection } from './queue.js';
import { db, jobs } from '@crawwl/database';
import { eq } from 'drizzle-orm';
import { logger } from './logger.js';

const RESULT_EXPIRY = 60 * 60 * 24; // 24 hours

export async function saveJobResult(jobId: string, result: any): Promise<void> {
  // 1. Save to Redis (Cache)
  await redisConnection.setex(`result:${jobId}`, RESULT_EXPIRY, JSON.stringify(result));

  // 2. Save to PostgreSQL (Persistence)
  try {
    await db.update(jobs)
      .set({
        status: result.success ? 'completed' : 'failed',
        statusCode: result.statusCode,
        markdown: result.markdown,
        html: result.html,
        json: result.json,
        screenshot: result.screenshot,
        engine: result.metadata?.engine,
        duration: result.metadata?.duration,
        error: result.error,
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, jobId));
  } catch (error: any) {
    logger.error({
      message: `Failed to persist job ${jobId} to PostgreSQL`,
      error: error.message
    });
  }
}

export async function getJobResult(jobId: string): Promise<any | null> {
  // 1. Try Redis first
  const cached = await redisConnection.get(`result:${jobId}`);
  if (cached) {
    return JSON.parse(cached);
  }

  // 2. Fallback to PostgreSQL
  try {
    const results = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
    return results.length > 0 ? results[0] : null;
  } catch (error: any) {
    logger.error({
      message: `Failed to fetch job ${jobId} from PostgreSQL`,
      error: error.message
    });
    return null;
  }
}

/**
 * Initialize a job record in the database before processing starts.
 */
export async function initJobInDb(jobId: string, url: string): Promise<void> {
  try {
    await db.insert(jobs).values({
      id: jobId,
      url,
      status: 'pending',
    }).onConflictDoNothing();
  } catch (error: any) {
    logger.error({
      message: `Failed to initialize job ${jobId} in PostgreSQL`,
      error: error.message
    });
  }
}
