# Crawwl - Production-Ready Scraper & Crawler

Crawwl is a high-performance web scraping and crawling platform designed for AI agents and LLM applications. It features a multi-engine waterfall system, markdown transformation, and AI-powered structured extraction.

## Features

- **Multi-Engine Waterfall:** Automatically falls back from fast HTTP (Axios/Undici) to full browser (Playwright) if needed.
- **Stealth Mode:** Integrated stealth plugins and randomized user-agents to bypass anti-bot measures.
- **Markdown-First:** Optimized HTML-to-Markdown conversion with noise cancellation for LLM efficiency.
- **Structured Extraction:** Built-in AI support (OpenAI, Anthropic, Gemini) to extract structured JSON from pages.
- **Scalable Crawling:** Redis-backed recursive crawler with Bloom Filter deduplication for million-page crawls.
- **Operational Ready:** Prometheus metrics, Bull Board dashboard, circuit breakers, and Dead Letter Queue (DLQ).

## Tech Stack

- **Runtime:** Node.js (TypeScript)
- **Queue:** BullMQ (Redis)
- **Database:** PostgreSQL (Drizzle ORM)
- **Scraping:** Playwright, Axios, Undici (with advanced TLS)
- **AI:** AI SDK (Vercel)

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose

### Setup

1. **Clone and Install:**
   ```bash
   git clone https://github.com/your-repo/crawwl.git
   cd crawwl
   pnpm install
   ```

2. **Configure Environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys and database credentials
   ```

3. **Start Infrastructure:**
   ```bash
   docker-compose up -d redis db
   ```

4. **Run Migrations:**
   ```bash
   pnpm --filter @crawwl/database drizzle-kit push
   ```

5. **Start Services:**
   ```bash
   pnpm dev
   ```

## API Usage

### Scrape a Page

```bash
curl -X POST http://localhost:3000/v1/scrape \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "url": "https://example.com",
    "formats": ["markdown", "screenshot"],
    "timeout": 30000
  }'
```

### Start a Crawl

```bash
curl -X POST http://localhost:3000/v1/crawl \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "url": "https://docs.example.com",
    "maxDepth": 3,
    "limit": 100
  }'
```

## Admin Dashboard

Access the job queue dashboard at: `http://localhost:3000/v1/admin/queues`
(Default credentials: `admin` / `admin`)

## License

MIT
