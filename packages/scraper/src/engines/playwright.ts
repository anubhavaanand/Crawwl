import { chromium } from 'playwright-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { Browser, BrowserContextOptions } from 'playwright';
import { IScraperEngine, ScrapeOptions, ScrapeResult } from '../types.js';
import { UserAgentManager } from '../providers/user-agent.js';
import { ProxyManager } from '../providers/proxy.js';

// Add stealth plugin
chromium.use(StealthPlugin());

export class PlaywrightEngine implements IScraperEngine {
  name = 'playwright';

  async scrape(options: ScrapeOptions): Promise<ScrapeResult> {
    let browser: Browser | null = null;
    try {
      // Launch with stealth enabled via playwright-extra
      browser = await chromium.launch({ 
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-blink-features=AutomationControlled',
        ]
      });
      
      const userAgent = options.mobile 
        ? UserAgentManager.getMobile() 
        : UserAgentManager.getRandom();

      const contextOptions: BrowserContextOptions = {
        userAgent,
        viewport: options.mobile ? { width: 375, height: 667 } : { width: 1280, height: 720 },
      };

      // Handle Proxy Rotation
      const proxyUrl = ProxyManager.getNext();
      if (options.proxy !== 'none' && proxyUrl) {
        contextOptions.proxy = { server: proxyUrl };
      }

      // Handle TLS Verification bypass
      if (options.skipTlsVerification) {
        contextOptions.ignoreHTTPSErrors = true;
      }

      const context = await browser.newContext(contextOptions);
      const page = await context.newPage();
      
      const response = await page.goto(options.url, {
        waitUntil: 'networkidle',
        timeout: options.timeout,
      });

      if (options.waitFor) {
        await page.waitForTimeout(options.waitFor);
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
