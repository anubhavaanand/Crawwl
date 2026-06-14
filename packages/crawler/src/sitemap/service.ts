import { SitemapParser, SitemapUrl } from './parser.js';
import { crawlQueue, logger } from '@crawwl/core';
import { CrawlOptions } from '../types.js';
import { CrawlerState } from '../state.js';
import { RuleEngine } from '../filter.js';

export class SitemapService {
  private parser: SitemapParser;

  constructor() {
    this.parser = new SitemapParser();
  }

  /**
   * Discover and queue all URLs from a site's sitemaps.
   */
  public async discoverAndQueue(sitemapUrls: string[], crawlId: string, options: CrawlOptions): Promise<void> {
    const queue = [...sitemapUrls];
    const processedSitemaps = new Set<string>();

    while (queue.length > 0) {
      const currentSitemap = queue.shift()!;
      if (processedSitemaps.has(currentSitemap)) continue;
      
      processedSitemaps.add(currentSitemap);
      logger.info(`Processing sitemap: ${currentSitemap}`);

      const { urls, nestedSitemaps } = await this.parser.parse(currentSitemap);

      // Add nested sitemaps to the processing queue
      queue.push(...nestedSitemaps);

      // Queue valid URLs
      for (const item of urls) {
        if (RuleEngine.shouldFollow(item.url, options.url, options)) {
          const visited = await CrawlerState.isVisited(crawlId, item.url);
          if (!visited) {
            await crawlQueue.add('crawl', {
              url: item.url,
              depth: 0, // Sitemap URLs are treated as seed level
              crawlId,
              options
            });
          }
        }
      }
    }
  }
}
