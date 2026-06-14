import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DomainCircuitBreaker } from './circuitBreaker.js';
import { redisConnection } from './queue.js';

vi.mock('./queue.js', () => ({
  redisConnection: {
    incr: vi.fn(),
    pexpire: vi.fn(),
    set: vi.fn(),
    get: vi.fn(),
    del: vi.fn(),
  },
}));

vi.mock('./logger.js', () => ({
  logger: {
    warn: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe('DomainCircuitBreaker', () => {
  const domain = 'example.com';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getDomain', () => {
    it('should extract hostname from URL', () => {
      expect(DomainCircuitBreaker.getDomain('https://example.com/path')).toBe('example.com');
      expect(DomainCircuitBreaker.getDomain('http://sub.test.org?q=1')).toBe('sub.test.org');
    });

    it('should return "unknown" for invalid URLs', () => {
      expect(DomainCircuitBreaker.getDomain('not-a-url')).toBe('unknown');
    });
  });

  describe('isOpen', () => {
    it('should return true if circuit is open in Redis', async () => {
      vi.mocked(redisConnection.get).mockResolvedValue('1');
      const result = await DomainCircuitBreaker.isOpen(domain);
      expect(result).toBe(true);
      expect(redisConnection.get).toHaveBeenCalledWith(`circuit:open:${domain}`);
    });

    it('should return false if circuit is not open', async () => {
      vi.mocked(redisConnection.get).mockResolvedValue(null);
      const result = await DomainCircuitBreaker.isOpen(domain);
      expect(result).toBe(false);
    });
  });

  describe('recordFailure', () => {
    it('should increment failure count and return false if threshold not reached', async () => {
      vi.mocked(redisConnection.incr).mockResolvedValue(1);
      
      const result = await DomainCircuitBreaker.recordFailure(domain, { threshold: 3, windowMs: 1000, cooldownMs: 1000 });
      
      expect(result).toBe(false);
      expect(redisConnection.incr).toHaveBeenCalled();
      expect(redisConnection.pexpire).toHaveBeenCalled();
    });

    it('should open circuit and return true if threshold reached', async () => {
      vi.mocked(redisConnection.incr).mockResolvedValue(3);
      
      const result = await DomainCircuitBreaker.recordFailure(domain, { threshold: 3, windowMs: 1000, cooldownMs: 1000 });
      
      expect(result).toBe(true);
      expect(redisConnection.set).toHaveBeenCalledWith(`circuit:open:${domain}`, '1', 'PX', 1000);
    });
  });

  describe('recordSuccess', () => {
    it('should delete failure count', async () => {
      await DomainCircuitBreaker.recordSuccess(domain);
      expect(redisConnection.del).toHaveBeenCalledWith(`circuit:failures:${domain}`);
    });
  });
});
