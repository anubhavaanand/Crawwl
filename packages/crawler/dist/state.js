import { redisConnection } from '@crawwl/core';
import { BloomFilter } from './bloom.js';
export class CrawlerState {
    static async isVisited(crawlId, url) {
        // 1. Fast check with Bloom Filter
        const mightBeVisited = await BloomFilter.isVisited(crawlId, url);
        if (!mightBeVisited)
            return false;
        // 2. Exact check with Redis Set (to handle Bloom Filter false positives)
        const key = `crawl:${crawlId}:visited`;
        return (await redisConnection.sismember(key, url)) === 1;
    }
    static async markVisited(crawlId, url) {
        const key = `crawl:${crawlId}:visited`;
        // Update both Bloom Filter and Exact Set
        await Promise.all([
            BloomFilter.markVisited(crawlId, url),
            redisConnection.sadd(key, url)
        ]);
        // Set expiry to 24 hours
        await redisConnection.expire(key, 24 * 60 * 60);
    }
    static async getPageCount(crawlId) {
        const key = `crawl:${crawlId}:visited`;
        return await redisConnection.scard(key);
    }
}
