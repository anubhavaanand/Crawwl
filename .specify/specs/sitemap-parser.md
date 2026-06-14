# Feature Specification: Sitemap Parser

**Feature Branch**: `002-sitemap-parser`

**Created**: 2026-05-17

**Status**: Draft

**Input**: User description: "Implement high-speed page discovery via sitemap.xml, supporting both direct sitemaps and sitemap indexes."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Automatic Sitemap Discovery (Priority: P1)

As a user, I want to provide a base URL, and have the system automatically look for `sitemap.xml` in common locations (e.g., `/sitemap.xml`, robots.txt reference).

**Why this priority**: It reduces user friction by not requiring them to know the exact sitemap URL.

**Independent Test**: Provide `https://example.com` and verify the system finds and parses `https://example.com/sitemap.xml` if it exists.

---

### User Story 2 - Sitemap Index Support (Priority: P2)

As a user, I want the system to handle sitemap indexes that point to multiple sub-sitemaps (common on large sites).

**Why this priority**: Mandatory for large production sites (e.g., news sites, e-commerce) where a single sitemap is too large.

**Independent Test**: Provide a mock sitemap index and verify it recursively fetches and parses all sub-sitemaps.

---

### User Story 3 - Queue Integration (Priority: P3)

As a user, I want all URLs discovered via the sitemap to be added to the scraping queue with appropriate metadata.

**Why this priority**: This is how the discovery logic actually triggers the work.

**Independent Test**: Verify that a sitemap with 50 URLs results in 50 `scrape-jobs` being added to BullMQ.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support XML sitemaps and Sitemap Indexes.
- **FR-002**: System MUST extract URLs, lastmod (if available), and priority from the sitemap.
- **FR-003**: System MUST respect a `limit` parameter to avoid queuing too many jobs at once.
- **FR-004**: System MUST check the `visited` set in Redis to avoid re-scraping URLs found in sitemaps that have already been processed.

### Key Entities

- **SitemapSession**: Represents the process of discovery and queuing from a sitemap.
- **SitemapURL**: A data structure containing the URL and its associated metadata (lastmod, priority).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Successfully parse a sitemap with 10,000 URLs in under 2 seconds.
- **SC-002**: Handle malformed XML gracefully without crashing the worker.
- **SC-003**: 100% success rate in following `sitemap:` links found in `robots.txt`.

## Assumptions

- We will use an external library like `fast-xml-parser` or a dedicated sitemap parser for high-speed XML handling.
- The sitemap parser will run as a specialized job in the `crawl-jobs` queue or a new `discovery-jobs` queue.
