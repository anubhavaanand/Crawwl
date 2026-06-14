import { pgTable, text, timestamp, integer, uuid, jsonb, boolean, doublePrecision, index } from 'drizzle-orm/pg-core';

export const jobs = pgTable('jobs', {
  id: uuid('id').primaryKey(),
  url: text('url').notNull(),
  status: text('status', { enum: ['pending', 'processing', 'completed', 'failed'] }).notNull().default('pending'),
  
  // Results
  statusCode: integer('status_code'),
  markdown: text('markdown'),
  html: text('html'),
  json: jsonb('json'),
  screenshot: text('screenshot'), // Base64
  
  // Metadata
  engine: text('engine'),
  duration: integer('duration_ms'),
  error: text('error'),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    urlIndex: index('url_idx').on(table.url),
    statusIndex: index('status_idx').on(table.status),
  };
});

export const crawls = pgTable('crawls', {
  id: uuid('id').primaryKey(),
  baseUrl: text('base_url').notNull(),
  status: text('status', { enum: ['active', 'completed', 'failed', 'cancelled'] }).notNull().default('active'),
  
  // Configuration
  maxDepth: integer('max_depth').notNull(),
  limit: integer('limit').notNull(),
  
  // Progress
  pagesCrawled: integer('pages_crawled').default(0).notNull(),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    baseUrlIndex: index('base_url_idx').on(table.baseUrl),
    crawlStatusIndex: index('crawl_status_idx').on(table.status),
  };
});

// Many-to-one relationship from job to crawl
export const jobToCrawl = pgTable('job_to_crawl', {
  jobId: uuid('job_id').references(() => jobs.id).notNull(),
  crawlId: uuid('crawl_id').references(() => crawls.id).notNull(),
}, (table) => {
  return {
    jobIdIndex: index('job_id_idx').on(table.jobId),
    crawlIdIndex: index('crawl_id_idx').on(table.crawlId),
  };
});
