import { generateText } from 'ai';
import { AiManager, ModelProvider } from './index.js';

export class VisionService {
  /**
   * Describes a screenshot using a vision model.
   */
  public static async describeImage(
    base64Image: string,
    options: { provider?: ModelProvider } = {}
  ): Promise<string> {
    const { text } = await generateText({
      model: AiManager.getModel(options.provider),
      system: 'You are a visual assistant. Describe the provided screenshot in detail, focusing on layout, content, and key data points.',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Please describe this screenshot:' },
            { type: 'image', image: base64Image },
          ],
        },
      ],
    });

    return text;
  }
}
