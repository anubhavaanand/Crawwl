import { generateObject } from 'ai';
import { AiManager, ModelProvider } from './index.js';
import { z } from 'zod';
import { logger } from '@crawwl/core';

export interface ExtractionOptions {
  provider?: ModelProvider;
  systemPrompt?: string;
  schemaDescription?: string;
  temperature?: number;
}

export class StructuredExtractor {
  /**
   * Extracts structured data from text/markdown using a Zod schema.
   */
  public static async extract<T>(
    text: string,
    schema: z.ZodSchema<T>,
    options: ExtractionOptions = {}
  ): Promise<T> {
    if (!text || text.trim().length < 10) {
      logger.warn('AI Extraction skipped: Content too short');
      return {} as T;
    }

    try {
      const systemMessage = options.systemPrompt || 
        `You are an expert data extractor specialized in converting web content (Markdown) into structured JSON.
        Your goal is to extract precisely the information requested.
        ${options.schemaDescription ? `CONTEXT ABOUT THE DATA: ${options.schemaDescription}` : ''}
        
        RULES:
        1. Only extract information that is present in the provided content.
        2. If a field is missing, use null or follow the schema's optionality.
        3. Clean up whitespace and fix minor formatting errors.
        4. Do not make up information.
        5. If the content is empty or irrelevant, return an empty object matching the schema structure.`;

      const { object, finishReason, usage } = await generateObject({
        model: AiManager.getModel(options.provider),
        schema,
        system: systemMessage,
        prompt: `EXTRACT FROM THIS CONTENT:\n\n${text}`,
        temperature: options.temperature ?? 0,
      });

      logger.info({
        message: 'AI Extraction completed',
        finishReason,
        tokens: usage.totalTokens,
      });

      return object;
    } catch (error: any) {
      logger.error({
        message: 'AI Extraction failed',
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }
}
