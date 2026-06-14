# Tasks: Sitemap Parser Implementation

**Input**: Design documents from `.specify/specs/sitemap-parser.md` and `.specify/plans/002-sitemap-parser.md`

## Phase 1: Setup

- [x] T001 Install `fast-xml-parser` in `packages/crawler`
- [x] T002 Create directory structure `packages/crawler/src/sitemap`

## Phase 2: Logic Core

- [x] T003 Implement `SitemapParser` (XML handling for urlset/sitemapindex) in `packages/crawler/src/sitemap/parser.ts`
- [x] T004 Implement `SitemapDiscovery` (robots.txt lookup) in `packages/crawler/src/sitemap/discovery.ts`
- [ ] T005 Create unit tests for parser in `packages/crawler/tests/sitemap-parser.test.ts`

## Phase 3: Orchestration

- [x] T006 Implement `SitemapService` (fetching and recursive index processing)
- [ ] T007 Setup `SitemapWorker` to process discovery jobs and queue `scrape-jobs`

## Phase 4: Integration

- [ ] T008 Expose sitemap discovery in the API (manual trigger or auto-discovery during crawl)
