import { redisConnection, logger } from '@crawwl/core';

export class DomainLimiter {
  /**
   * Checks if a domain is currently restricted by a rate limit.
   * Returns true if allowed, false if restricted.
   */
  public static async check(domain: string, delaySeconds: number): Promise<boolean> {
    if (!delaySeconds || delaySeconds <= 0) return true;

    const key = `limit:domain:${domain}`;
    const lastRequest = await redisConnection.get(key);

    if (lastRequest) {
      return false;
    }

    // Set lock for the duration of the delay
    await redisConnection.set(key, 'lock', 'EX', delaySeconds);
    return true;
  }

  /**
   * Gets the recommended wait time for a domain if it's currently limited.
   */
  public static async getRemainingDelay(domain: string): Promise<number> {
    const key = `limit:domain:${domain}`;
    return await redisConnection.ttl(key);
  }
}
