import axios from 'axios';
import { URL } from 'url';
import { logger } from '@crawwl/core';

export class SitemapDiscovery {
  public static async findSitemaps(baseUrl: string): Promise<string[]> {
    const sitemaps = new Set<string>();

    // 1. Try robots.txt
    try {
      const robotsUrl = new URL('/robots.txt', baseUrl).toString();
      const response = await axios.get(robotsUrl, { timeout: 5000 });
      const lines = response.data.split('\n');
      
      for (const line of lines) {
        if (line.toLowerCase().startsWith('sitemap:')) {
          const sitemapUrl = line.split(':').slice(1).join(':').trim();
          if (sitemapUrl) sitemaps.add(sitemapUrl);
        }
      }
    } catch (e) {
      // Ignore robots.txt errors
    }

    // 2. Try common locations if none found in robots.txt
    if (sitemaps.size === 0) {
      const commonPaths = ['/sitemap.xml', '/sitemap_index.xml'];
      for (const path of commonPaths) {
        try {
          const url = new URL(path, baseUrl).toString();
          const head = await axios.head(url, { timeout: 3000 });
          if (head.status === 200) {
            sitemaps.add(url);
          }
        } catch (e) {
          // Ignore 404s
        }
      }
    }

    return Array.from(sitemaps);
  }
}
