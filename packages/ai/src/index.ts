import { openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
import { LanguageModel } from 'ai';

export type ModelProvider = 'openai' | 'anthropic' | 'google';

export class AiManager {
  /**
   * Returns a configured language model based on environment variables.
   */
  public static getModel(provider?: ModelProvider): LanguageModel {
    const activeProvider = provider || (process.env.AI_PROVIDER as ModelProvider) || 'openai';

    switch (activeProvider) {
      case 'anthropic':
        return anthropic(process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022');
      case 'google':
        return google(process.env.GOOGLE_MODEL || 'gemini-1.5-pro');
      case 'openai':
      default:
        return openai(process.env.OPENAI_MODEL || 'gpt-4o');
    }
  }
}

export * from './extractor.js';
export * from './chunker.js';
export * from './vision.js';

