# Feature Specification: Data Persistence

**Feature Branch**: `005-data-persistence`
**Created**: 2026-05-17
**Status**: Manual Draft (Architect Override)

## Summary
The current system stores job results in Redis with a 24-hour TTL. This is insufficient for long-term analytics, auditing, or large-scale data retrieval. Phase 5 introduces a persistent PostgreSQL database layer to store job history, full results, and performance metrics.

## User Scenarios & Testing

### User Story 1 - Job History Persistence (Priority: P1)
As a user, I want to be able to retrieve the results of a scrape job I ran last week, so that I can audit historical data.
**Acceptance Scenarios**:
1. **Given** a job was completed 48 hours ago, **When** I request the result via `/v1/jobs/:jobId`, **Then** the system should return the data from PostgreSQL (even if Redis has expired).

### User Story 2 - Basic Performance Analytics (Priority: P2)
As a system administrator, I want to see which scraping engine (Fetch vs. Playwright) has a higher success rate for a specific domain.
**Acceptance Scenarios**:
1. **Given** 100 jobs have been run, **When** I query the analytics table, **Then** I should see a breakdown of status codes and engine choices per domain.

## Requirements

- **FR-001**: System MUST store every scrape and crawl job record in PostgreSQL.
- **FR-002**: System MUST use Drizzle ORM for schema management and migrations.
- **FR-003**: System MUST link crawl sessions to individual job results (Many-to-One).
- **FR-004**: System MUST record job metadata: engine used, duration, status code, and error messages.

## Success Criteria
- **SC-001**: 100% of completed jobs are searchable in PostgreSQL.
- **SC-002**: Database migration system is automated (Drizzle-kit).
- **SC-003**: API response time for job retrieval remains < 100ms when fetching from Postgres.
