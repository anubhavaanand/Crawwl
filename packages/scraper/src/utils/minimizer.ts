import * as cheerio from 'cheerio';

export class HtmlMinimizer {
  /**
   * Aggressively cleans HTML to leave only potentially relevant content for LLMs.
   */
  public static minimize(html: string): string {
    const $ = cheerio.load(html);

    // 1. Remove obvious noise
    const noiseSelectors = [
      'script', 'style', 'iframe', 'noscript', 'canvas', 'svg', 'header', 'footer', 'nav', 'aside',
      '.ads', '.advertisement', '.social-share', '.sidebar', '.menu', '.nav', '.footer', '.header',
      '[role="banner"]', '[role="navigation"]', '[role="contentinfo"]', '[role="complementary"]'
    ];
    noiseSelectors.forEach(s => $(s).remove());

    // 2. Extract from primary content container if likely
    const contentContainers = ['article', 'main', '#content', '.content', '.main', '.post-content', '.article-body'];
    for (const container of contentContainers) {
      const el = $(container);
      if (el.length > 0 && el.text().trim().length > 200) {
        return el.html() || html;
      }
    }

    // 3. Fallback: Body cleanup
    const body = $('body');
    
    // Remove hidden elements
    body.find('*').each((_, el) => {
      const style = $(el).attr('style');
      if (style && (style.includes('display: none') || style.includes('visibility: hidden'))) {
        $(el).remove();
      }
    });

    // Remove elements with very low text density (likely menus/widgets)
    // Simplified: remove very small text blocks that are likely noise
    body.find('div, section').each((_, el) => {
      const text = $(el).text().trim();
      const html = $(el).html() || '';
      if (text.length > 0 && text.length < 50 && html.includes('<a')) {
        // $(el).remove(); // Careful with this, might remove useful navigation links
      }
    });

    return body.html() || html;
  }
}
