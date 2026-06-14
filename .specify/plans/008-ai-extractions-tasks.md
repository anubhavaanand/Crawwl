# Tasks: AI & Extractions Implementation

**Input**: Design documents from `.specify/specs/ai-extractions.md` and `.specify/plans/008-ai-extractions.md`

## Phase 1: Setup & AI Core

- [x] T001 Create `packages/ai` directory structure and `package.json`
- [x] T002 Install dependencies: `ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `zod`
- [x] T003 Configure `tsconfig.json` and monorepo linking for the AI package
- [x] T004 Implement model factory in `packages/ai/src/index.ts` to handle provider configuration

## Phase 2: Structured Extraction

- [x] T005 Implement `extractStructuredData` in `packages/ai/src/extractor.ts` using `generateObject`
- [x] T006 Update `ScrapeOptions` in `@crawwl/scraper` to include an optional `extractionSchema`
- [x] T007 Integrate AI extraction into the background worker's completion step
- [x] T008 Add support for custom Zod schemas passed via the API

## Phase 3: Semantic Processing & Vision

- [x] T009 Implement `SemanticChunker` in `packages/ai/src/chunker.ts` for RAG optimization
- [x] T010 Implement `VisionService` in `packages/ai/src/vision.ts` to describe screenshots
- [ ] T011 Update the `jobs` table in PostgreSQL to store AI-generated insights and chunks
- [ ] T012 Add unit tests for extraction logic (using mocked LLM responses)
