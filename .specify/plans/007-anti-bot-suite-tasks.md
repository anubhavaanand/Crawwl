# Tasks: Anti-Bot & Stealth Suite Implementation

**Input**: Design documents from `.specify/specs/anti-bot.md` and `.specify/plans/007-anti-bot-suite.md`

## Phase 1: Browser Stealth

- [x] T001 Install dependencies: `playwright-extra`, `puppeteer-extra-plugin-stealth`
- [x] T002 Implement `StealthBrowserEngine` in `packages/scraper/src/engines/stealth-browser.ts`
- [x] T003 Update `ScraperRunner` to include the stealth browser engine in the waterfall

## Phase 2: Rotation & Identity

- [x] T004 Create `UserAgentManager` with a curated list of modern UA strings
- [x] T005 Create `ProxyManager` in `packages/scraper/src/providers/proxy.ts`
- [x] T006 Implement Round-Robin rotation logic for proxies
- [x] T007 Integrate UA and Proxy rotation into `FetchEngine` and `PlaywrightEngine`

## Phase 3: Advanced Network Stealth

- [x] T008 Install `undici` for advanced HTTP/TLS control
- [x] T009 Implement `StealthFetchEngine` in `packages/scraper/src/engines/stealth-fetch.ts`
- [x] T010 Configure TLS Fingerprinting (Ciphers, Extensions) to mimic Chrome
- [ ] T011 Add verification tests for stealth (using headless-check or similar)
