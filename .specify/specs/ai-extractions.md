# Feature Specification: AI & Extractions

**Feature Branch**: `008-ai-extractions`
**Created**: 2026-05-17
**Status**: Manual Draft (Architect Override)

## Summary
The ultimate goal of Crawwl is to provide clean data for AI agents. While we have Markdown and basic JSON, many use cases require extracting specific data fields into a strict schema. Phase 8 integrates LLMs to provide structured extraction, semantic chunking, and visual analysis.

## User Scenarios & Testing

### User Story 1 - Schema-Based Extraction (Priority: P1)
As a developer, I want to provide a Zod schema and get back a validated JSON object from a scraped page, so that I don't have to write custom regex for every site.
**Acceptance Scenarios**:
1. **Given** a product page and a schema defining `price`, `title`, and `inStock`, **When** using the AI engine, **Then** the system should return a validated JSON object matching that schema.

### User Story 2 - Semantic Chunking for RAG (Priority: P2)
As an AI engineer, I want to split long documents into chunks based on meaning rather than just character count, so that my vector search remains accurate.
**Acceptance Scenarios**:
1. **Given** a 5000-word article, **When** chunking semantically, **Then** headers and related paragraphs should stay together within reasonable token limits.

### User Story 3 - Visual Analysis (Priority: P3)
As a user, I want the system to describe the content of a screenshot taken during scraping, so that I can understand visual-only elements (like charts or complex layouts).
**Acceptance Scenarios**:
1. **Given** a screenshot of a dashboard, **When** vision extraction is enabled, **Then** the system should provide a text description of the visible data.

## Requirements

- **FR-001**: System MUST integrate the **Vercel AI SDK** (`ai`) for model-agnostic LLM calls.
- **FR-002**: System MUST support `json_schema` extraction using OpenAI/Anthropic/Google models.
- **FR-003**: System MUST implement a `SemanticChunker` utility for Markdown.
- **FR-004**: System MUST handle rate-limiting and retries for AI providers.

## Success Criteria
- **SC-001**: Extraction accuracy exceeds 95% for clearly defined schemas on standard HTML.
- **SC-002**: Semantic chunks never break in the middle of a sentence or a code block.
- **SC-003**: System handles "context window" limits by automatically trimming or summarizing inputs.
