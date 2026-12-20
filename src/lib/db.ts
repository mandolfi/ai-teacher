import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * Neon Postgres (HTTP driver) for AI Teacher progress sync.
 *
 * `DATABASE_URL` is set in Vercel (Production + Preview) via the Neon
 * integration, but is absent locally. In that case `sql` is null and API
 * routes must answer 503 with a clean error instead of crashing the build
 * or the request. The connection string is never logged or returned.
 */
const databaseUrl = process.env.DATABASE_URL?.trim();

export const dbConfigured: boolean = Boolean(databaseUrl);

export type Sql = NeonQueryFunction<false, false>;

export const sql: Sql | null = databaseUrl ? neon(databaseUrl) : null;

let schemaReady: Promise<void> | null = null;

/**
 * Idempotent schema creation, run once per server instance on first use
 * (the promise is cached in module scope; a failure clears the cache so a
 * later request can retry). One row per Neon Auth user.
 */
export function ensureSchema(db: Sql): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await db`
        CREATE TABLE IF NOT EXISTS ai_teacher_profiles (
          user_id    text PRIMARY KEY,
          email      text,
          name       text,
          path       text,
          lang       text,
          completed  jsonb NOT NULL DEFAULT '[]'::jsonb,
          xp         jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        )
      `;
      // Review cards, bookmarks, active days (see src/lib/extras.ts).
      await db`
        ALTER TABLE ai_teacher_profiles
        ADD COLUMN IF NOT EXISTS extras jsonb NOT NULL DEFAULT '{}'::jsonb
      `;
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}
