import { XMLParser } from 'fast-xml-parser';
import axios from 'axios';
import { logger } from '@crawwl/core';

export interface SitemapUrl {
  url: string;
  lastMod?: string;
  changeFreq?: string;
  priority?: number;
}

export class SitemapParser {
  private parser: XMLParser;

  constructor() {
    this.parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
    });
  }

  /**
   * Parses a sitemap XML and returns all discovered URLs.
   * Handles both <urlset> (URLs) and <sitemapindex> (nested sitemaps).
   */
  public async parse(sitemapUrl: string): Promise<{ urls: SitemapUrl[], nestedSitemaps: string[] }> {
    try {
      const response = await axios.get(sitemapUrl, { timeout: 10000 });
      const jsonObj = this.parser.parse(response.data);

      const urls: SitemapUrl[] = [];
      const nestedSitemaps: string[] = [];

      // 1. Handle Sitemap Index (Nested Sitemaps)
      if (jsonObj.sitemapindex && jsonObj.sitemapindex.sitemap) {
        const indexItems = Array.isArray(jsonObj.sitemapindex.sitemap) 
          ? jsonObj.sitemapindex.sitemap 
          : [jsonObj.sitemapindex.sitemap];
        
        for (const item of indexItems) {
          if (item.loc) nestedSitemaps.push(item.loc);
        }
      }

      // 2. Handle URL Set
      if (jsonObj.urlset && jsonObj.urlset.url) {
        const urlItems = Array.isArray(jsonObj.urlset.url) 
          ? jsonObj.urlset.url 
          : [jsonObj.urlset.url];
        
        for (const item of urlItems) {
          if (item.loc) {
            urls.push({
              url: item.loc,
              lastMod: item.lastmod,
              changeFreq: item.changefreq,
              priority: item.priority ? parseFloat(item.priority) : undefined,
            });
          }
        }
      }

      return { urls, nestedSitemaps };
    } catch (error: any) {
      logger.error(`Failed to parse sitemap ${sitemapUrl}: ${error.message}`);
      return { urls: [], nestedSitemaps: [] };
    }
  }
}
