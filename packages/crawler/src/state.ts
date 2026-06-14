import { redisConnection } from '@crawwl/core';
import { BloomFilter } from './bloom.js';

export class CrawlerState {
  public static async isVisited(crawlId: string, url: string): Promise<boolean> {
    // 1. Fast check with Bloom Filter
    const mightBeVisited = await BloomFilter.isVisited(crawlId, url);
    if (!mightBeVisited) return false;

    // 2. Exact check with Redis Set (to handle Bloom Filter false positives)
    const key = `crawl:${crawlId}:visited`;
    return (await redisConnection.sismember(key, url)) === 1;
  }

  public static async markVisited(crawlId: string, url: string): Promise<void> {
    const key = `crawl:${crawlId}:visited`;
    
    // Update both Bloom Filter and Exact Set
    await Promise.all([
      BloomFilter.markVisited(crawlId, url),
      redisConnection.sadd(key, url)
    ]);

    // Set expiry to 24 hours
    await redisConnection.expire(key, 24 * 60 * 60);
  }

  public static async getPageCount(crawlId: string): Promise<number> {
    const key = `crawl:${crawlId}:visited`;
    return await redisConnection.scard(key);
  }
}
