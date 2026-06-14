# Tasks: Crawler Hardening Implementation

**Input**: Design documents from `.specify/specs/crawler-hardening.md` and `.specify/plans/006-crawler-hardening.md`

## Phase 1: Sitemap Discovery & Parsing

- [x] T001 Implement `SitemapParser` using `fast-xml-parser` in `packages/crawler/src/sitemap/parser.ts`
- [x] T002 Update `RobotsManager` to detect and return sitemap URLs
- [x] T003 Implement `SitemapService` to handle nested indexes and URL queuing
- [x] T004 Integrate sitemap discovery into the `CrawlerService` seed job logic

## Phase 2: Per-Domain Rate Limiting

- [x] T005 Create `DomainLimiter` in `packages/crawler/src/limiter.ts` using Redis
- [x] T006 Update `RobotsManager` to extract `Crawl-delay` values
- [x] T007 Implement wait/backoff logic in `CrawlerService` when rate limits are active

## Phase 3: Scaling & Optimization

- [ ] T008 Implement `BloomFilter` deduplication class in `packages/crawler/src/bloom.ts`
- [x] T009 Refactor `CrawlerState` to use the new `VisitedTracker` abstraction
- [ ] T010 Add unit tests for sitemap parsing and rate-limiting logic
