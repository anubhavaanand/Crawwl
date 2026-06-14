import { redisConnection } from './queue.js';
import { logger } from './logger.js';

export interface CircuitBreakerConfig {
  threshold: number;      // Number of failures before opening
  windowMs: number;       // Window to track failures
  cooldownMs: number;     // Time to stay open
}

const DEFAULT_CONFIG: CircuitBreakerConfig = {
  threshold: 5,
  windowMs: 60 * 1000,    // 1 minute
  cooldownMs: 5 * 60 * 1000, // 5 minutes
};

export class DomainCircuitBreaker {
  public static async recordFailure(domain: string, config: CircuitBreakerConfig = DEFAULT_CONFIG): Promise<boolean> {
    const failureKey = `circuit:failures:${domain}`;
    const openKey = `circuit:open:${domain}`;

    // Increment failure count
    const count = await redisConnection.incr(failureKey);
    
    if (count === 1) {
      await redisConnection.pexpire(failureKey, config.windowMs);
    }

    if (count >= config.threshold) {
      await redisConnection.set(openKey, '1', 'PX', config.cooldownMs);
      logger.warn({
        message: `Circuit opened for domain: ${domain}`,
        domain,
        failures: count
      });
      return true; // Circuit opened
    }

    return false; // Circuit still closed
  }

  public static async isOpen(domain: string): Promise<boolean> {
    const openKey = `circuit:open:${domain}`;
    const isOpen = await redisConnection.get(openKey);
    return isOpen === '1';
  }

  public static async recordSuccess(domain: string): Promise<void> {
    const failureKey = `circuit:failures:${domain}`;
    await redisConnection.del(failureKey);
  }

  public static getDomain(url: string): string {
    try {
      const parsed = new URL(url);
      return parsed.hostname;
    } catch {
      return 'unknown';
    }
  }
}
