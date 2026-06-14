# Tasks: Advanced Anti-Bot Suite Implementation

**Input**: Design documents from `.specify/specs/anti-bot.md` and `.specify/plans/003-anti-bot-suite.md`

## Phase 1: Setup

- [ ] T001 Install `user-agents` and `http-proxy-agent` in `packages/scraper`
- [ ] T002 Create directory `packages/scraper/src/anti-bot`

## Phase 2: Core Components

- [ ] T003 Implement `ProfileGenerator` (random UA/Viewport) in `packages/scraper/src/anti-bot/profiles.ts`
- [ ] T004 Implement `ProxyProvider` (rotation & health) in `packages/scraper/src/anti-bot/proxy.ts`
- [ ] T005 Implement `BlockDetector` (keywords & status codes) in `packages/scraper/src/anti-bot/detection.ts`

## Phase 3: Engine Updates

- [ ] T006 Inject stealth scripts and profiles into `PlaywrightEngine`
- [ ] T007 Add proxy support to `FetchEngine`
- [ ] T008 Update `ScraperRunner` with intelligent retry/waterfall logic

## Phase 4: Verification

- [ ] T009 Create a bot-check test suite using `bot.sannysoft.com` or similar
