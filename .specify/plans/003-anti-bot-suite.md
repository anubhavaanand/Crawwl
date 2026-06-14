# Implementation Plan: Advanced Anti-Bot Suite

**Branch**: `003-anti-bot-suite` | **Date**: 2026-05-17 | **Spec**: `.specify/specs/anti-bot.md`

## Summary
Enhance the `@crawwl/scraper` package with sophisticated anti-detection techniques. This includes implementing a "Stealth Profile" system for Playwright, a rotation-capable Proxy Provider, and intelligent block detection that triggers the Waterfall retry logic.

## Technical Context

**Language/Version**: TypeScript 5.4.5

**Primary Dependencies**: 
- `playwright` (Core)
- `user-agents` (UA pool generation)
- `http-proxy-agent` (For fetch-level proxies)

## Project Structure

### Source Code
```text
packages/scraper/src/
├── anti-bot/
│   ├── profiles.ts     # UA, Viewport, and Fingerprint definitions
│   ├── proxy.ts        # Proxy rotation and health logic
│   └── detection.ts    # Block detection (status codes, HTML)
├── engines/
│   ├── playwright.ts   # Updated to use Stealth profiles
│   └── fetch.ts        # Updated to use Proxies
```

## Implementation Steps

1.  **Proxy Provider:** Implement a thread-safe `ProxyProvider` in `packages/core` (or scraper) that rotates a list of proxies from an environment variable.
2.  **Stealth Playwright:** Modify `PlaywrightEngine` to apply evasive JS scripts (e.g., hiding `navigator.webdriver`, spoofing plugins/languages).
3.  **Waterfall Logic Update:** Update `ScraperRunner` to:
    - Detect blocks (403, 429, "Access Denied" in body).
    - If blocked on `fetch`, retry with `playwright` + `stealth` + `new proxy`.
