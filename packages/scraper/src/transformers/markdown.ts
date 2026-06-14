import TurndownService from 'turndown';
import { HtmlMinimizer } from '../utils/minimizer.js';

export class MarkdownTransformer {
  private turndown: TurndownService;

  constructor() {
    this.turndown = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced',
      emDelimiter: '_',
    });

    // Custom rules for turndown if needed
    this.turndown.addRule('remove-images', {
      filter: ['img'],
      replacement: () => ''
    });
  }

  public transform(html: string): string {
    const cleanedHtml = HtmlMinimizer.minimize(html);
    return this.turndown.turndown(cleanedHtml);
  }
}
