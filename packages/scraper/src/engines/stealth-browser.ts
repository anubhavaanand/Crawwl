import { chromium } from 'playwright-extra';
import stealthPlugin from 'puppeteer-extra-plugin-stealth';
import { IScraperEngine, ScrapeOptions, ScrapeResult } from '../types.js';
import { Browser, BrowserContextOptions } from 'playwright';

// Use the stealth plugin
(chromium as any).use(stealthPlugin());

export class StealthBrowserEngine implements IScraperEngine {
  name = 'stealth-browser';

  async scrape(options: ScrapeOptions): Promise<ScrapeResult> {
    let browser: Browser | null = null;
    try {
      // Launch with stealth
      browser = await (chromium as any).launch({ headless: true });
      
      const contextOptions: BrowserContextOptions = {
        userAgent: options.mobile 
          ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1'
          : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        viewport: options.mobile ? { width: 375, height: 667 } : { width: 1280, height: 720 },
      };

      // Handle Proxy
      const proxyUrl = process.env.PROXY_URL;
      if (options.proxy !== 'none' && proxyUrl) {
        contextOptions.proxy = { server: proxyUrl };
      }

      if (options.skipTlsVerification) {
        contextOptions.ignoreHTTPSErrors = true;
      }

      if (!browser) throw new Error('Browser failed to launch');
      const context = await browser.newContext(contextOptions);
      const page = await context.newPage();
      
      const response = await page.goto(options.url, {
        waitUntil: 'networkidle',
        timeout: options.timeout,
      });

      if (options.waitFor) {
        await new Promise(resolve => setTimeout(resolve, options.waitFor));
      }

      const html = await page.content();
      const statusCode = response?.status() || 200;

      let screenshot: string | undefined;
      if (options.formats.includes('screenshot')) {
        const buffer = await page.screenshot({ fullPage: true });
        screenshot = buffer.toString('base64');
      }

      return {
        success: statusCode >= 200 && statusCode < 300,
        url: options.url,
        statusCode,
        html,
        rawHtml: html,
        screenshot,
        metadata: {
          engine: this.name,
          title: await page.title(),
          stealth: true,
        }
      };
    } catch (error: any) {
      return {
        success: false,
        url: options.url,
        statusCode: 500,
        error: error.message,
        metadata: {
          engine: this.name,
        }
      };
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }
}
