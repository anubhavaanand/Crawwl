import * as cheerio from 'cheerio';
import { URL } from 'url';
export class LinkExtractor {
    /**
     * Extracts and normalizes links from HTML content.
     */
    static extract(html, baseUrl) {
        const $ = cheerio.load(html);
        const links = new Set();
        $('a[href]').each((_, element) => {
            const href = $(element).attr('href');
            if (href) {
                try {
                    const normalized = this.normalizeUrl(href, baseUrl);
                    if (normalized) {
                        links.add(normalized);
                    }
                }
                catch (e) {
                    // Ignore invalid URLs
                }
            }
        });
        return Array.from(links);
    }
    /**
     * Normalizes a URL: resolves relative paths, removes hashes,
     * strips trailing slashes, and sorts query parameters.
     */
    static normalizeUrl(href, baseUrl) {
        try {
            const url = new URL(href, baseUrl);
            // 1. Only follow http/https
            if (!['http:', 'https:'].includes(url.protocol))
                return null;
            // 2. Normalize Host (Lowercase)
            url.hostname = url.hostname.toLowerCase();
            // 3. Remove Hash
            url.hash = '';
            // 4. Sort Query Params for consistency
            url.searchParams.sort();
            // 5. Remove trailing slash from pathname
            if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
                url.pathname = url.pathname.slice(0, -1);
            }
            return url.toString();
        }
        catch (e) {
            return null;
        }
    }
}
