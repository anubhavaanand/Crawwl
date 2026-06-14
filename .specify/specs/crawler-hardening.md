# Feature Specification: Crawler Hardening (Sitemaps & Ethics)

**Feature Branch**: `006-crawler-hardening`
**Created**: 2026-05-17
**Status**: Manual Draft (Architect Override)

## Summary
To evolve from a basic recursive crawler to a production-grade engine, we must implement more sophisticated discovery and control mechanisms. This phase adds XML Sitemap parsing for immediate discovery, per-domain rate limiting for ethical compliance, and Bloom Filters for high-volume deduplication.

## User Scenarios & Testing

### User Story 1 - Sitemap-Driven Discovery (Priority: P1)
As a user, I want the crawler to check the `sitemap.xml` of a site first, so that it can discover all relevant pages without needing to follow every single link.
**Acceptance Scenarios**:
1. **Given** a site has a standard sitemap at `/sitemap.xml`, **When** a crawl starts, **Then** the crawler should parse the XML and queue all valid internal links before starting recursion.

### User Story 2 - Per-Domain Rate Limiting (Priority: P2)
As a user, I want the crawler to limit how fast it hits a single domain, so that I don't get blocked or overwhelm the target server.
**Acceptance Scenarios**:
1. **Given** a site has a `Crawl-delay: 5` in its robots.txt, **When** the crawler processes multiple jobs for that domain, **Then** it should wait at least 5 seconds between requests to that specific domain.

### User Story 3 - Large-Scale Deduplication (Priority: P3)
As a system administrator, I want the crawler to handle millions of URLs without using massive amounts of Redis memory.
**Acceptance Scenarios**:
1. **Given** a crawl of 100,000+ pages, **When** checking if a URL is visited, **Then** the system should use a Bloom Filter to minimize memory usage compared to a standard Redis Set.

## Requirements

- **FR-001**: System MUST parse XML sitemaps and nested sitemap indexes using `fast-xml-parser`.
- **FR-002**: System MUST implement a distributed rate-limiter using Redis to enforce per-domain delays.
- **FR-003**: System MUST provide an option to switch between standard Redis Sets and Bloom Filters for URL tracking.
- **FR-004**: System MUST automatically discover sitemaps via `robots.txt` entries.

## Success Criteria
- **SC-001**: Sitemap parsing completes in < 2s for files up to 10,000 URLs.
- **SC-002**: Crawler strictly adheres to `Crawl-delay` within a 100ms margin of error.
- **SC-003**: Redis memory usage for visited tracking is reduced by > 50% when using Bloom Filters for large crawls.
