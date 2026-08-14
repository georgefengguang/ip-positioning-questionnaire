import { neon } from '@neondatabase/serverless';

let sql;
let schemaReady;

export function getSql() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  if (!sql) sql = neon(process.env.DATABASE_URL);
  return sql;
}

export async function ensureSchema() {
  if (!schemaReady) {
    const db = getSql();
    schemaReady = db`
      CREATE TABLE IF NOT EXISTS ip_questionnaire_submissions (
        id UUID PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        schema_version INTEGER NOT NULL DEFAULT 1,
        consent BOOLEAN NOT NULL,
        answers JSONB NOT NULL
      )
    `;
  }
  return schemaReady;
}
