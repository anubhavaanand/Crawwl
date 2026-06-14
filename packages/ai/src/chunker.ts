export interface Chunk {
  text: string;
  metadata: {
    index: number;
    tokens: number;
  };
}

export class SemanticChunker {
  /**
   * Chunks markdown content based on logical sections (headers) and paragraph breaks.
   */
  public static async chunk(text: string, options: { maxTokens?: number } = {}): Promise<Chunk[]> {
    const maxTokens = options.maxTokens || 1000;
    const chunks: Chunk[] = [];
    
    // Very basic splitting by double newline (paragraphs)
    const paragraphs = text.split(/\n\n+/);
    let currentChunk = "";
    let chunkIndex = 0;

    for (const para of paragraphs) {
      if ((currentChunk.length + para.length) / 4 > maxTokens && currentChunk.length > 0) {
        chunks.push({
          text: currentChunk.trim(),
          metadata: { index: chunkIndex++, tokens: Math.floor(currentChunk.length / 4) }
        });
        currentChunk = "";
      }
      currentChunk += para + "\n\n";
    }

    if (currentChunk.trim().length > 0) {
      chunks.push({
        text: currentChunk.trim(),
        metadata: { index: chunkIndex++, tokens: Math.floor(currentChunk.length / 4) }
      });
    }

    return chunks;
  }
}
