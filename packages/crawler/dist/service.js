import { ScraperRunner } from '@crawwl/scraper';
import { LinkExtractor } from './extractor.js';
import { RuleEngine } from './filter.js';
import { RobotsManager } from './robots.js';
import { CrawlerState } from './state.js';
import { SitemapService } from './sitemap/service.js';
import { DomainLimiter } from './limiter.js';
import { crawlQueue, saveJobResult, initJobInDb, logger } from '@crawwl/core';
import { db, crawls, jobToCrawl } from '@crawwl/database';
import { eq, sql } from 'drizzle-orm';
import { URL } from 'url';
export class CrawlerService {
    scraperRunner;
    robotsManager;
    sitemapService;
    constructor() {
        this.scraperRunner = new ScraperRunner();
        this.robotsManager = new RobotsManager();
        this.sitemapService = new SitemapService();
    }
    async processJob(job) {
        const { url, depth, crawlId, options } = job.data;
        const jobId = job.id || `${crawlId}:${url}`;
        const domain = new URL(url).hostname;
        // 1. Initial Discovery Phase (Only for depth 0)
        if (depth === 0) {
            logger.info(`Starting discovery phase for crawl ${crawlId}`);
            const sitemaps = await this.robotsManager.getSitemaps(options.url);
            if (sitemaps.length > 0) {
                this.sitemapService.discoverAndQueue(sitemaps, crawlId, options).catch(err => {
                    logger.error(`Sitemap discovery failed: ${err.message}`);
                });
            }
        }
        // 2. Check if cancelled or limit reached
        const crawl = await db.query.crawls.findFirst({ where: eq(crawls.id, crawlId) });
        if (!crawl || crawl.status === 'cancelled') {
            logger.info(`Crawl ${crawlId} stopped: status is ${crawl?.status || 'not found'}`);
            return;
        }
        if (await CrawlerState.isVisited(crawlId, url))
            return;
        if (crawl.pagesCrawled >= crawl.limit) {
            logger.info(`Crawl ${crawlId} limit reached (${crawl.limit} pages).`);
            if (crawl.status === 'active') {
                await db.update(crawls).set({ status: 'completed' }).where(eq(crawls.id, crawlId));
            }
            return;
        }
        // 3. Ethical Check (Robots.txt & Rate Limiting)
        const crawlDelay = await this.robotsManager.getCrawlDelay(url) || 0;
        if (!options.ignoreRobotsTxt) {
            const allowed = await this.robotsManager.isAllowed(url);
            if (!allowed)
                return;
            // Enforce Crawl-delay
            if (crawlDelay > 0) {
                const isAllowedNow = await DomainLimiter.check(domain, crawlDelay);
                if (!isAllowedNow) {
                    logger.info(`Rate limited for ${domain}. Re-queueing job with ${crawlDelay}s delay.`);
                    await crawlQueue.add('crawl', job.data, { delay: crawlDelay * 1000 });
                    return;
                }
            }
        }
        // 4. Mark as visited & Initialize in DB
        await CrawlerState.markVisited(crawlId, url);
        await initJobInDb(jobId, url);
        // Link job to crawl
        await db.insert(jobToCrawl).values({ jobId, crawlId }).onConflictDoNothing();
        logger.info(`Marked ${url} as visited. Starting scrape...`);
        // 5. Scrape the content
        const result = await this.scraperRunner.run(options);
        logger.info(`Scrape finished for ${url}. Success: ${result.success}`);
        // 6. Save individual page result (Updates Postgres & Redis)
        await saveJobResult(jobId, result);
        // Increment count in Postgres
        await db.update(crawls)
            .set({ pagesCrawled: sql `${crawls.pagesCrawled} + 1` })
            .where(eq(crawls.id, crawlId));
        logger.info(`Saved result and updated progress for ${url}`);
        // 7. Discover and Queue new links if depth allows
        if (depth < options.maxDepth && result.success && result.html) {
            const links = LinkExtractor.extract(result.html, url);
            for (const link of links) {
                if (RuleEngine.shouldFollow(link, options.url, options)) {
                    // Check if already visited (early exit before queuing)
                    if (!(await CrawlerState.isVisited(crawlId, link))) {
                        await crawlQueue.add('crawl', {
                            url: link,
                            depth: depth + 1,
                            crawlId,
                            options
                        });
                    }
                }
            }
        }
    }
}
