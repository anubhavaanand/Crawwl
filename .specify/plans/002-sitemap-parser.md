# Implementation Plan: Sitemap Parser

**Branch**: `002-sitemap-parser` | **Date**: 2026-05-17 | **Spec**: `.specify/specs/sitemap-parser.md`

## Summary
The goal is to implement a high-speed sitemap discovery and parsing engine within the `@crawwl/crawler` package. It will automatically detect sitemaps, handle indexes recursively, and efficiently queue all discovered URLs for scraping.

## Technical Context

**Language/Version**: TypeScript 5.4.5

**Primary Dependencies**: 
- `fast-xml-parser` (High-performance XML parsing)
- `axios` (Fetching remote sitemaps)
- `@crawwl/core` (Queue access)

**Storage**: Redis (to track processed sitemap URLs)

## Project Structure

### Source Code
```text
packages/crawler/src/
├── sitemap/
│   ├── index.ts        # Public API
│   ├── discovery.ts    # robots.txt & common path lookup
│   ├── parser.ts       # XML to SitemapURL logic
│   └── service.ts      # Orchestration with BullMQ
```

## Implementation Steps

1.  **Parser Engine:** Implement `SitemapParser` using `fast-xml-parser` to handle `<urlset>` and `<sitemapindex>` tags.
2.  **Discovery Logic:** Add a function to `RobotsManager` to extract `Sitemap:` directives.
3.  **Crawler Integration:** Create a `SitemapWorker` that:
    - Fetches the sitemap.
    - Parses all URLs.
    - Deduplicates against Redis.
    - Adds to the `scrape-jobs` queue.
