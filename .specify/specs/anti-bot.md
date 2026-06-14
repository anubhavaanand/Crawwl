# Feature Specification: Anti-Bot & Stealth Suite

**Feature Branch**: `007-anti-bot-suite`
**Created**: 2026-05-17
**Status**: Manual Draft (Architect Override)

## Summary
Modern websites use sophisticated signals (browser fingerprinting, IP reputation, TLS handshakes) to detect and block scrapers. Phase 7 implements a multi-layered stealth suite to minimize detection and maximize success rates on protected sites.

## User Scenarios & Testing

### User Story 1 - Stealth Browser Execution (Priority: P1)
As a user, I want the browser-based scraper to pass common bot detection tests (like bot.sannysoft.com), so that I can scrape sites protected by Cloudflare or Akamai.
**Acceptance Scenarios**:
1. **Given** a site uses FingerprintJS, **When** scraping with Playwright, **Then** the browser should appear as a standard consumer Chrome instance.

### User Story 2 - Automated Proxy Rotation (Priority: P2)
As a user, I want each request to optionally come from a different IP address, so that I can avoid rate-limiting and IP-based blocking.
**Acceptance Scenarios**:
1. **Given** a list of proxy URLs, **When** multiple scrape jobs are run, **Then** each job should rotate through the proxy list or use a designated provider.

### User Story 3 - TLS Fingerprinting (Priority: P3)
As a user, I want my non-browser (Fetch) requests to mimic a real browser's TLS handshake, so that I can scrape sites that block generic library headers.
**Acceptance Scenarios**:
1. **Given** a site blocks `axios` or `undici` defaults, **When** using the Stealth engine, **Then** the request should succeed by mimicking a Chrome/Firefox TLS signature.

## Requirements

- **FR-001**: System MUST integrate `playwright-extra` with the Stealth plugin.
- **FR-002**: System MUST support a `proxyRotation` option in `ScrapeOptions`.
- **FR-003**: System MUST implement a "TLS Stealth" engine using `undici` or custom `https` agents.
- **FR-004**: System MUST rotate User-Agents from a curated list of modern browser strings.

## Success Criteria
- **SC-001**: Scraper passes 90%+ of standard stealth/bot checks.
- **SC-002**: Proxies are rotated per request when enabled.
- **SC-003**: System can successfully scrape a site that enforces "Browser-like" TLS signatures.
