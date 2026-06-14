import robotsParser from 'robots-parser';
import axios from 'axios';
import { logger, redisConnection } from '@crawwl/core';
export class RobotsManager {
    static CACHE_PREFIX = 'robots-cache:';
    static CACHE_TTL = 3600; // 1 hour
    async getRobots(baseUrl) {
        try {
            const parsedUrl = new URL(baseUrl);
            const robotsUrl = `${parsedUrl.protocol}//${parsedUrl.host}/robots.txt`;
            const cacheKey = `${RobotsManager.CACHE_PREFIX}${robotsUrl}`;
            // 1. Try Redis Cache
            const cached = await redisConnection.get(cacheKey);
            if (cached) {
                return robotsParser(robotsUrl, cached);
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
            return robotsParser(robotsUrl, robotsContent);
        }
        catch (e) {
            // If 404 or other error, return a mock that allows everything
            const parsedUrl = new URL(baseUrl);
            const robotsUrl = `${parsedUrl.protocol}//${parsedUrl.host}/robots.txt`;
            return robotsParser(robotsUrl, '');
        }
    }
    async getSitemaps(baseUrl) {
        const robots = await this.getRobots(baseUrl);
        return robots.getSitemaps() || [];
    }
    async getCrawlDelay(url, userAgent = '*') {
        const robots = await this.getRobots(url);
        return robots.getCrawlDelay(userAgent);
    }
    async isAllowed(url, userAgent = '*') {
        const robots = await this.getRobots(url);
        return robots.isAllowed(url, userAgent) ?? true;
    }
}
