import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index.js';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/crawwl';

// For migrations and queries
export const client = postgres(connectionString);
export const db = drizzle(client, { schema });

export * from './schema/index.js';
