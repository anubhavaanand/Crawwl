import { IScraperEngine, ScrapeOptions, ScrapeResult } from '../types.js';
import axios, { AxiosRequestConfig } from 'axios';
import { HttpProxyAgent } from 'http-proxy-agent';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { Agent as HttpAgent } from 'http';
import { Agent as HttpsAgent } from 'https';
import { UserAgentManager } from '../providers/user-agent.js';
import { ProxyManager } from '../providers/proxy.js';

export class FetchEngine implements IScraperEngine {
  name = 'fetch';

  async scrape(options: ScrapeOptions): Promise<ScrapeResult> {
    try {
      const userAgent = options.mobile 
        ? UserAgentManager.getMobile() 
        : UserAgentManager.getRandom();

      const config: AxiosRequestConfig = {
        timeout: options.timeout,
        validateStatus: () => true,
        headers: {
          'User-Agent': userAgent,
        }
      };

      // Handle TLS Verification
      if (options.skipTlsVerification) {
        config.httpsAgent = new HttpsAgent({ rejectUnauthorized: false });
      }

      // Handle Proxy Rotation
      const proxyUrl = ProxyManager.getNext();
      if (options.proxy !== 'none' && proxyUrl) {
        const httpAgent = new HttpProxyAgent(proxyUrl);
        const httpsAgent = options.skipTlsVerification 
          ? new HttpsProxyAgent(proxyUrl, { rejectUnauthorized: false })
          : new HttpsProxyAgent(proxyUrl);
        
        config.httpAgent = httpAgent;
        config.httpsAgent = httpsAgent;
      }

      const response = await axios.get(options.url, config);

      return {
        success: response.status >= 200 && response.status < 300,
        url: options.url,
        statusCode: response.status,
        html: response.data,
        rawHtml: response.data,
        metadata: {
          engine: this.name,
          contentType: response.headers['content-type'],
        }
      };
    } catch (error: any) {
      return {
        success: false,
        url: options.url,
        statusCode: error.response?.status || 500,
        error: error.message,
        metadata: {
          engine: this.name,
        }
      };
    }
  }
}
