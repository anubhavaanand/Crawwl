import { redisConnection } from '@crawwl/core';
import { createHash } from 'crypto';

export class BloomFilter {
  // Configurable parameters
  private static BITSET_SIZE = 1024 * 1024 * 8; // 1MB = 8 million bits
  private static HASH_COUNT = 3;

  /**
   * Generates k hash values for a given string.
   */
  private static getHashes(val: string): number[] {
    const hashes: number[] = [];
    for (let i = 0; i < this.HASH_COUNT; i++) {
      const hash = createHash('md5')
        .update(val + i)
        .digest();
      
      // Use the first 4 bytes of the MD5 hash as an integer
      const num = hash.readUInt32BE(0);
      hashes.push(num % this.BITSET_SIZE);
    }
    return hashes;
  }

  /**
   * Checks if the URL is possibly visited.
   */
  public static async isVisited(crawlId: string, url: string): Promise<boolean> {
    const key = `crawl:${crawlId}:bloom`;
    const hashes = this.getHashes(url);

    // Check all bits in one go if possible, or sequentially
    const results = await Promise.all(
      hashes.map(idx => redisConnection.getbit(key, idx))
    );

    return results.every(res => res === 1);
  }

  /**
   * Marks the URL as visited in the bloom filter.
   */
  public static async markVisited(crawlId: string, url: string): Promise<void> {
    const key = `crawl:${crawlId}:bloom`;
    const hashes = this.getHashes(url);

    const pipeline = redisConnection.pipeline();
    for (const idx of hashes) {
      pipeline.setbit(key, idx, 1);
    }
    pipeline.expire(key, 24 * 60 * 60); // 24h expiry
    await pipeline.exec();
  }
}
