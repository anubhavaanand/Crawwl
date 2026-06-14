CREATE TABLE IF NOT EXISTS "crawls" (
	"id" uuid PRIMARY KEY NOT NULL,
	"base_url" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"max_depth" integer NOT NULL,
	"limit" integer NOT NULL,
	"pages_crawled" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "job_to_crawl" (
	"job_id" uuid NOT NULL,
	"crawl_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "jobs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"url" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"status_code" integer,
	"markdown" text,
	"html" text,
	"json" jsonb,
	"screenshot" text,
	"engine" text,
	"duration_ms" integer,
	"error" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "job_to_crawl" ADD CONSTRAINT "job_to_crawl_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "job_to_crawl" ADD CONSTRAINT "job_to_crawl_crawl_id_crawls_id_fk" FOREIGN KEY ("crawl_id") REFERENCES "public"."crawls"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "base_url_idx" ON "crawls" ("base_url");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "crawl_status_idx" ON "crawls" ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "job_id_idx" ON "job_to_crawl" ("job_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "crawl_id_idx" ON "job_to_crawl" ("crawl_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "url_idx" ON "jobs" ("url");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "status_idx" ON "jobs" ("status");