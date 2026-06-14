# Implementation Plan: AI & Extractions

**Branch**: `008-ai-extractions` | **Date**: 2026-05-17 | **Spec**: `.specify/specs/ai-extractions.md`

## Summary
Create a new `@crawwl/ai` package to house all LLM-related logic. Update the API to support an `extractionSchema` parameter and the Scraper to support vision-based analysis.

## Technical Context
- **AI Engine**: Vercel AI SDK (`ai`)
- **Providers**: OpenAI, Anthropic, Google (configurable via env)
- **Validation**: Zod (for schema-based extraction)
- **Chunking**: `langchain` recursive text splitter or custom semantic logic.

## Project Structure
```text
packages/ai/
├── src/
│   ├── index.ts        # Client exports
│   ├── extractor.ts    # Schema-based logic
│   ├── chunker.ts      # Semantic splitting
│   └── vision.ts       # Image-to-text
├── package.json
└── tsconfig.json
```

## Implementation Steps

### Phase 1: AI Foundation
1. Create `packages/ai` package.
2. Install `ai` and provider SDKs.
3. Implement a unified `ModelProvider` factory to switch between OpenAI/Anthropic.

### Phase 2: Structured Extraction
1. Implement `extractStructuredData` using `generateObject` from AI SDK.
2. Update `apps/api` to accept `schema` in the `/scrape` and `/crawl` requests.
3. Add a "Transformation" step in the worker to trigger AI extraction if requested.

### Phase 3: Chunking & Vision
1. Implement `SemanticChunker` for Markdown.
2. Implement `ImageAnalyzer` to process screenshots from `@crawwl/scraper`.
3. Update database schema to store "AI Metadata" (chunks, captions).
