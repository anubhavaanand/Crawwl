import * as cheerio from 'cheerio';

export class HtmlMinimizer {
  /**
   * Minimize HTML for LLM consumption.
   * Preserves semantic structure while stripping noise and attributes.
   */
  public static minimize(html: string): string {
    const $ = cheerio.load(html);

    // 1. Remove non-content tags
    $('script, style, iframe, noscript, svg, path, link, meta, canvas, video, audio, embed, object').remove();

    // 2. Remove common non-content elements by class/id heuristics
    const noiseSelectors = [
      '.ads', '.advertisement', '.social-share', 'nav', 'header', 'footer', 
      '.menu', '.sidebar', '.widget', '#comments', '.comments', '.popup',
      '[role="banner"]', '[role="navigation"]', '[role="contentinfo"]'
    ];
    $(noiseSelectors.join(',')).remove();

    // 3. Keep only semantic content tags
    const semanticTags = [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'article', 'main', 'section',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'ul', 'ol', 'li', 'b', 'strong',
      'i', 'em', 'a', 'blockquote', 'code', 'pre', 'span', 'div'
    ];

    // 4. Remove all attributes except href, src, and alt
    $('*').each((_, el) => {
      const element = $(el);
      const node = el as any;
      
      // If tag is not semantic, and it's not the body/html, we could potentially flatten it
      // but for now let's just clean attributes
      const attribs = node.attribs || {};
      Object.keys(attribs).forEach(attr => {
        if (!['href', 'src', 'alt'].includes(attr)) {
          element.removeAttr(attr);
        }
      });
    });

    // 5. Remove empty elements that don't carry meaning
    $('div:empty, span:empty, p:empty').remove();

    // 6. Remove comments
    $('*').contents().filter((_, el) => el.type === 'comment').remove();

    // 7. Clean up whitespace
    let result = $('body').html() || html;
    result = result.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();

    return result;
  }

  /**
   * Aggressive stripping: returns only the text content of semantic tags.
   */
  public static strip(html: string): string {
    const $ = cheerio.load(html);
    $('script, style').remove();
    return $('body').text().replace(/\s+/g, ' ').trim();
  }
}

