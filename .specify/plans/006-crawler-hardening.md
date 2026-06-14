# Implementation Plan: Crawler Hardening

**Branch**: `006-crawler-hardening` | **Date**: 2026-05-17 | **Spec**: `.specify/specs/crawler-hardening.md`

## Summary
Enhance the `@crawwl/crawler` package with a dedicated Sitemap service and a Redis-backed rate limiter. Introduce a `BloomFilter` class for state management.

## Technical Context
- **Sitemap Parsing**: `fast-xml-parser`
- **Rate Limiting**: `bullmq` per-job rate limits or custom Redis script
- **Bloom Filter**: `ioredis` with RedisBloom module or custom JS implementation if module is unavailable.

## Project Structure
```text
packages/crawler/
├── src/
│   ├── sitemap/
│   │   ├── parser.ts     # XML logic
│   │   ├── discovery.ts  # Robots.txt detection
│   │   └── service.ts    # Orchestration
│   ├── limiter.ts        # Redis rate-limiting logic
│   └── bloom.ts          # Deduplication abstraction
```

## Implementation Steps

### Phase 1: Sitemap Discovery
1. Create `SitemapParser` to handle XML and nested indexes.
2. Update `RobotsManager` to extract `Sitemap:` directives.
3. Integrate sitemap discovery into the initial seed phase of a crawl.

### Phase 2: Rate Limiting
1. Implement a `DomainLimiter` using Redis `INCR` and `EXPIRE`.
2. Update `CrawlerService` to check the limiter before calling `scraperRunner`.
3. Add support for `Crawl-delay` from the parsed robots.txt.

### Phase 3: Scaling (Bloom Filters)
1. Implement a Redis-backed Bloom Filter.
2. Create a `VisitedTracker` interface to allow hot-swapping between Set and Bloom Filter based on the `limit` option.
