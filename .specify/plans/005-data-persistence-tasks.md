# Tasks: Data Persistence Implementation

**Input**: Design documents from `.specify/specs/data-persistence.md` and `.specify/plans/005-data-persistence.md`

## Phase 1: Setup & Foundation

- [x] T001 Create `packages/database` directory structure and `package.json`
- [x] T002 Install Drizzle ORM and Postgres driver dependencies
- [x] T003 Configure `tsconfig.json` for the database package
- [x] T004 Implement `jobs` and `crawls` schema definitions in `packages/database/src/schema/`
- [x] T005 Initialize Drizzle client and connection pool in `packages/database/src/db.ts`

## Phase 2: Core Integration

- [x] T006 Update `apps/api` to record new jobs in PostgreSQL upon receipt
- [x] T007 Update `apps/worker` to persist job results and performance metadata (duration, engine) to PostgreSQL
- [x] T008 Implement fallback logic: check PostgreSQL if job result is not found in Redis

## Phase 3: Analytics & Migrations

- [x] T009 Setup `drizzle.config.ts` for migration management
- [x] T010 Generate and run initial migrations
- [ ] T011 Create a simple analytics utility to report success rates by domain
