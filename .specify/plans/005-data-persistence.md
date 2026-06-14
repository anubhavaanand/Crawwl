# Implementation Plan: Data Persistence

**Branch**: `005-data-persistence` | **Date**: 2026-05-17 | **Spec**: `.specify/specs/data-persistence.md`

## Summary
Implement a new `@crawwl/database` package providing a shared Drizzle ORM instance. Update the API and Worker to record every job transition into PostgreSQL.

## Technical Context
- **Database**: PostgreSQL 16+
- **ORM**: Drizzle ORM
- **Driver**: `postgres`
- **Migration Tool**: `drizzle-kit`

## Project Structure
```text
packages/database/
├── src/
│   ├── index.ts        # Client export
│   ├── schema/
│   │   ├── jobs.ts     # Scrape jobs schema
│   │   └── crawls.ts   # Crawl session schema
│   └── db.ts           # Drizzle instance
├── drizzle.config.ts   # Tool config
└── package.json
```

## Implementation Steps

### Phase 1: Database Foundation
1. Create `packages/database` package.
2. Define `jobs` table: `id`, `url`, `status`, `engine`, `statusCode`, `markdown`, `json`, `error`, `duration`, `createdAt`, `updatedAt`.
3. Define `crawl_sessions` table: `id`, `baseUrl`, `maxDepth`, `limit`, `status`.

### Phase 2: Integration
1. Update `@crawwl/core` to export a database connection utility.
2. Update `@crawwl/api` to create a Postgres record when a job is received (POST /scrape).
3. Update `@crawwl/worker` to update the record with the final result and engine stats.

### Phase 3: Migration & Analytics
1. Setup `drizzle-kit` for automated migrations.
2. Create a basic analytics query (exported function) to count successes vs failures.
