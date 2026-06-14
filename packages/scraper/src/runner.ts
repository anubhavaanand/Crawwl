import { IScraperEngine, ScrapeOptions, ScrapeResult } from './types.js';
import { FetchEngine } from './engines/fetch.js';
import { StealthFetchEngine } from './engines/stealth-fetch.js';
import { PlaywrightEngine } from './engines/playwright.js';
import { StealthBrowserEngine } from './engines/stealth-browser.js';
import { MarkdownTransformer } from './transformers/markdown.js';
import { JsonTransformer } from './transformers/json.js';
import { StructuredExtractor } from '@crawwl/ai';
import { jsonSchemaToZod } from './utils/zod.js'; // We'll need a helper to convert raw JSON schema to zod

export class ScraperRunner {
  private engines: IScraperEngine[];
  private markdownTransformer: MarkdownTransformer;

  constructor() {
    this.engines = [
      new FetchEngine(),
      new StealthFetchEngine(),
      new PlaywrightEngine(),
      new StealthBrowserEngine(),
    ];
    this.markdownTransformer = new MarkdownTransformer();
  }

  async run(options: ScrapeOptions): Promise<ScrapeResult> {
    let lastResult: ScrapeResult | null = null;

    for (const engine of this.engines) {
      if (options.formats.includes('screenshot') && engine.name === 'fetch') {
        continue;
      }

      const result = await engine.scrape(options);
      
      if (result.success && result.html) {
        // 1. Core Transformations
        if (options.formats.includes('markdown') || options.extractionSchema) {
          result.markdown = this.markdownTransformer.transform(result.html);
        }
        
        if (options.formats.includes('json')) {
          result.json = JsonTransformer.transform(result.html);
        }

        // 2. AI Extraction
        if (options.extractionSchema && result.markdown) {
          try {
            // If it's a raw JSON schema, we wrap it in a zod helper or pass directly if generator supports it
            // For now, assume we use generateObject which can take a zod schema.
            // We use a simplified implementation where we pass the schema as an object to generateObject
            result.extraction = await StructuredExtractor.extract(
              result.markdown, 
              options.extractionSchema as any,
              {
                schemaDescription: options.extractionDescription
              }
            );
          } catch (error: any) {
            result.metadata.extractionError = error.message;
          }
        }

        // Handle format cleanup
        if (!options.formats.includes('html')) {
          delete result.html;
        }
        if (!options.formats.includes('rawHtml')) {
          delete result.rawHtml;
        }
      }

      lastResult = result;

      if (result.success) {
        return result;
      }

      if (result.statusCode === 404) {
        return result;
      }
    }

    return lastResult!;
  }
}
