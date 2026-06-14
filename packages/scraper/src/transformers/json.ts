import * as cheerio from 'cheerio';

export class JsonTransformer {
  /**
   * Basic JSON extraction - extracts structured metadata and common fields.
   * In a real Phase 7 implementation, this would use an LLM with a schema.
   */
  public static transform(html: string): Record<string, any> {
    const $ = cheerio.load(html);
    const result: Record<string, any> = {
      title: $('title').text().trim(),
      description: $('meta[name="description"]').attr('content') || '',
      ogTitle: $('meta[property="og:title"]').attr('content') || '',
      ogDescription: $('meta[property="og:description"]').attr('content') || '',
      canonical: $('link[rel="canonical"]').attr('href') || '',
      h1: $('h1').map((_, el) => $(el).text().trim()).get(),
      links: $('a[href]').map((_, el) => ({
        text: $(el).text().trim(),
        href: $(el).attr('href')
      })).get().slice(0, 20) // Limit to first 20 for basic JSON
    };

    return result;
  }
}
