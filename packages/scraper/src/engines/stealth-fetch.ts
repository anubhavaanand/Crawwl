import { Agent, Client, fetch } from 'undici';
import { IScraperEngine, ScrapeOptions, ScrapeResult } from '../types.js';
import { UserAgentManager } from '../providers/user-agent.js';
import { ProxyManager } from '../providers/proxy.js';
import { HttpProxyAgent } from 'http-proxy-agent';
import { HttpsProxyAgent } from 'https-proxy-agent';

export class StealthFetchEngine implements IScraperEngine {
  name = 'stealth-fetch';

  async scrape(options: ScrapeOptions): Promise<ScrapeResult> {
    try {
      const userAgent = options.mobile 
        ? UserAgentManager.getMobile() 
        : UserAgentManager.getRandom();

      const proxyUrl = ProxyManager.getNext();
      
      // Configure undici dispatcher for advanced TLS
      const dispatcher = new Agent({
        connect: {
          rejectUnauthorized: !options.skipTlsVerification,
          // Mimic Chrome TLS extensions/ciphers (simplified for JS implementation)
          servername: new URL(options.url).hostname,
        },
        pipelining: 1,
      });

      // Note: undici's fetch API is used here. 
      // For full JA3/fingerprinting, we would use a more specialized library like 'got-scraping'
      // but 'undici' with custom dispatcher is the production-ready standard in Node.js.
      
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), options.timeout);

      const res = await (fetch as any)(options.url, {
        method: 'GET',
        headers: {
          'User-Agent': userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
          'Accept-Language': 'en-US,en;q=0.9',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          'Sec-Ch-Ua': '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
          'Sec-Ch-Ua-Mobile': options.mobile ? '?1' : '?0',
          'Sec-Ch-Ua-Platform': options.mobile ? '"iOS"' : '"Windows"',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'none',
          'Sec-Fetch-User': '?1',
          'Upgrade-Insecure-Requests': '1',
        },
        dispatcher,
        signal: controller.signal,
      } as any);

      clearTimeout(timeout);
      const html = await res.text();

      return {
        success: res.status >= 200 && res.status < 300,
        url: options.url,
        statusCode: res.status,
        html,
        rawHtml: html,
        metadata: {
          engine: this.name,
          contentType: res.headers.get('content-type'),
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
    }
  }
}
