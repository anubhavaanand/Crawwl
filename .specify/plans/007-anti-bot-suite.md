# Implementation Plan: Anti-Bot & Stealth Suite

**Branch**: `007-anti-bot-suite` | **Date**: 2026-05-17 | **Spec**: `.specify/specs/anti-bot.md`

## Summary
Enhance the `@crawwl/scraper` package with specialized stealth engines and rotation logic. Integrate third-party stealth plugins and implement custom TLS profiles.

## Technical Context
- **Browser Stealth**: `playwright-extra`, `puppeteer-extra-plugin-stealth`
- **TLS Stealth**: `undici` (supports better TLS customization)
- **Proxy Management**: Round-robin rotation or Provider integration

## Project Structure
```text
packages/scraper/
├── src/
│   ├── engines/
│   │   ├── stealth-browser.ts  # Playwright + Stealth
│   │   └── stealth-fetch.ts    # Undici + TLS Fingerprint
│   ├── providers/
│   │   ├── proxy.ts            # Rotation logic
│   │   └── user-agent.ts       # UA Database
```

## Implementation Steps

### Phase 1: Browser Stealth
1. Install `playwright-extra` and `puppeteer-extra-plugin-stealth`.
2. Implement `StealthBrowserEngine` inheriting from `PlaywrightEngine`.
3. Update `ScraperRunner` to prioritize the stealth engine for high-security targets.

### Phase 2: Proxy & UA Rotation
1. Create a `ProxyManager` that supports static lists and provider APIs.
2. Implement a rotating `UserAgentManager`.
3. Update existing engines to pull UA and Proxy from these managers.

### Phase 3: TLS Fingerprinting
1. Implement `StealthFetchEngine` using `undici`.
2. Configure custom TLS connectors to mimic modern browser handshakes (h2 support, specific cipher suites).
