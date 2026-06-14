import robotsParser from 'robots-parser';
import axios from 'axios';
import { logger, redisConnection } from '@crawwl/core';

export class RobotsManager {
  private static CACHE_PREFIX = 'robots-cache:';
  private static CACHE_TTL = 3600; // 1 hour

  private async getRobots(baseUrl: string): Promise<any> {
    try {
      const parsedUrl = new URL(baseUrl);
      const robotsUrl = `${parsedUrl.protocol}//${parsedUrl.host}/robots.txt`;
      const cacheKey = `${RobotsManager.CACHE_PREFIX}${robotsUrl}`;

      // 1. Try Redis Cache
      const cached = await redisConnection.get(cacheKey);
      if (cached) {
        return (robotsParser as any)(robotsUrl, cached);
      }

      // 2. Fetch from Source
      logger.debug(`Fetching robots.txt from ${robotsUrl}`);
      const response = await axios.get(robotsUrl, { 
        timeout: 5000,
        headers: { 'User-Agent': 'Crawwl/1.0.0 (AI Crawler)' }
      });
      
      const robotsContent = response.data;
      
      // 3. Save to Cache
      await redisConnection.setex(cacheKey, RobotsManager.CACHE_TTL, robotsContent);

      return (robotsParser as any)(robotsUrl, robotsContent);
    } catch (e: any) {
      // If 404 or other error, return a mock that allows everything
      const parsedUrl = new URL(baseUrl);
      const robotsUrl = `${parsedUrl.protocol}//${parsedUrl.host}/robots.txt`;
      return (robotsParser as any)(robotsUrl, ''); 
    }
  }

  public async getSitemaps(baseUrl: string): Promise<string[]> {
    const robots = await this.getRobots(baseUrl);
    return (robots as any).getSitemaps() || [];
  }

  public async getCrawlDelay(url: string, userAgent: string = '*'): Promise<number | undefined> {
    const robots = await this.getRobots(url);
    return (robots as any).getCrawlDelay(userAgent);
  }

  public async isAllowed(url: string, userAgent: string = '*'): Promise<boolean> {
    const robots = await this.getRobots(url);
    return (robots as any).isAllowed(url, userAgent) ?? true;
  }
}
