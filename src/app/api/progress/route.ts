import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "@/lib/auth/server";
import { ensureSchema, sql, type Sql } from "@/lib/db";
import { mergeExtras, sanitizeExtras, type Extras } from "@/lib/extras";

export const dynamic = "force-dynamic";

/**
 * Progress sync for the signed-in user (one row in ai_teacher_profiles).
 *
 * GET  -> { user, profile, completed, xp }   (creates the profile row if
 *         absent; `profile` is null until a learning path has been chosen,
 *         otherwise { path, lang } with lang possibly null)
 * POST -> same shape, after merging the body into the stored state:
 *         completed = union, xp = max per key (so multi-device sync and
 *         localStorage migration never lose progress). `resetPath` first
 *         removes that path's keys (base: "base-…", advanced:
 *         "lesson:…"/"lab:…"), then any new values in the same body merge.
 *
 * 401 when signed out, 503 when DATABASE_URL is not configured (local),
 * 400 on invalid input. Error bodies are stable codes, never details.
 */

const MAX_BODY_BYTES = 256 * 1024;
const MAX_KEYS = 1000;
const MAX_KEY_LENGTH = 128;
const MAX_XP = 10000;
const KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9:_./-]*$/;

type LearningPath = "base" | "advanced";
type Lang = "en" | "it" | "de";

interface ProfileRow {
  path: string | null;
  lang: string | null;
  completed: unknown;
  xp: unknown;
  extras?: unknown;
}

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

function isValidKey(key: unknown): key is string {
  return (
    typeof key === "string" &&
    key.length >= 1 &&
    key.length <= MAX_KEY_LENGTH &&
    KEY_PATTERN.test(key)
  );
}

function sanitizeCompleted(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out = new Set<string>();
  for (const item of value) if (isValidKey(item)) out.add(item);
  return [...out];
}

function sanitizeXp(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
    if (isValidKey(key) && typeof v === "number" && Number.isFinite(v)) {
      out[key] = Math.min(MAX_XP, Math.max(0, v));
    }
  }
  return out;
}

function belongsToPath(key: string, path: LearningPath): boolean {
  return path === "base"
    ? key.startsWith("base-")
    : key.startsWith("lesson:") || key.startsWith("lab:");
}

function toResponse(user: SessionUser, row: ProfileRow) {
  const path =
    row.path === "base" || row.path === "advanced" ? row.path : null;
  const lang =
    row.lang === "en" || row.lang === "it" || row.lang === "de"
      ? row.lang
      : null;
  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
    profile: path ? { path, lang } : null,
    completed: sanitizeCompleted(row.completed),
    xp: sanitizeXp(row.xp),
    extras: sanitizeExtras(row.extras),
  });
}

/** Fetch the profile row, creating it (path null) on first sight of the user. */
async function loadOrCreateProfile(
  db: Sql,
  user: SessionUser,
): Promise<ProfileRow> {
  const rows = (await db`
    INSERT INTO ai_teacher_profiles (user_id, email, name)
    VALUES (${user.id}, ${user.email}, ${user.name})
    ON CONFLICT (user_id) DO UPDATE SET
      email = COALESCE(EXCLUDED.email, ai_teacher_profiles.email),
      name  = COALESCE(EXCLUDED.name, ai_teacher_profiles.name)
    RETURNING path, lang, completed, xp, extras
  `) as ProfileRow[];
  return rows[0];
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");
  if (!sql) return fail(503, "database_not_configured");
  try {
    await ensureSchema(sql);
    const row = await loadOrCreateProfile(sql, user);
    return toResponse(user, row);
  } catch {
    return fail(500, "internal_error");
  }
}

interface ProgressUpdate {
  path?: LearningPath | null;
  lang?: Lang;
  completed?: string[];
  xp?: Record<string, number>;
  extras?: Extras;
  resetPath?: LearningPath;
}

/** Strict validation: returns null on any malformed field. */
function parseUpdate(body: unknown): ProgressUpdate | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  const update: ProgressUpdate = {};

  if ("path" in b) {
    if (b.path === null || b.path === "base" || b.path === "advanced") {
      update.path = b.path;
    } else return null;
  }
  if ("lang" in b) {
    if (b.lang === "en" || b.lang === "it" || b.lang === "de") {
      update.lang = b.lang;
    } else return null;
  }
  if ("resetPath" in b) {
    if (b.resetPath === "base" || b.resetPath === "advanced") {
      update.resetPath = b.resetPath;
    } else return null;
  }
  if ("completed" in b) {
    if (!Array.isArray(b.completed) || b.completed.length > MAX_KEYS) {
      return null;
    }
    if (!b.completed.every(isValidKey)) return null;
    update.completed = [...new Set(b.completed as string[])];
  }
  if ("xp" in b) {
    if (!b.xp || typeof b.xp !== "object" || Array.isArray(b.xp)) return null;
    const entries = Object.entries(b.xp as Record<string, unknown>);
    if (entries.length > MAX_KEYS) return null;
    const xp: Record<string, number> = {};
    for (const [key, v] of entries) {
      if (!isValidKey(key)) return null;
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > MAX_XP) {
        return null;
      }
      xp[key] = v;
    }
    update.xp = xp;
  }
  if ("extras" in b) {
    if (!b.extras || typeof b.extras !== "object" || Array.isArray(b.extras)) {
      return null;
    }
    update.extras = sanitizeExtras(b.extras);
  }
  return update;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");
  if (!sql) return fail(503, "database_not_configured");

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return fail(413, "payload_too_large");

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return fail(400, "invalid_request");
  }
  if (raw.length > MAX_BODY_BYTES) return fail(413, "payload_too_large");

  let parsed: unknown;
  try {
    parsed = raw ? JSON.parse(raw) : {};
  } catch {
    return fail(400, "invalid_request");
  }
  const update = parseUpdate(parsed);
  if (!update) return fail(400, "invalid_request");

  try {
    await ensureSchema(sql);
    const row = await loadOrCreateProfile(sql, user);

    let completed = sanitizeCompleted(row.completed);
    let xp = sanitizeXp(row.xp);
    let extras = sanitizeExtras(row.extras);

    if (update.resetPath) {
      const reset = update.resetPath;
      completed = completed.filter((key) => !belongsToPath(key, reset));
      xp = Object.fromEntries(
        Object.entries(xp).filter(([key]) => !belongsToPath(key, reset)),
      );
    }
    if (update.completed) {
      completed = [...new Set([...completed, ...update.completed])];
    }
    if (update.xp) {
      for (const [key, v] of Object.entries(update.xp)) {
        xp[key] = Math.max(xp[key] ?? 0, v);
      }
    }
    if (update.extras) extras = mergeExtras(extras, update.extras);
    if (completed.length > MAX_KEYS || Object.keys(xp).length > MAX_KEYS) {
      return fail(400, "invalid_request");
    }

    const nextPath =
      update.path !== undefined
        ? update.path
        : row.path === "base" || row.path === "advanced"
          ? row.path
          : null;
    const nextLang =
      update.lang ??
      (row.lang === "en" || row.lang === "it" || row.lang === "de"
        ? row.lang
        : null);

    const rows = (await sql`
      UPDATE ai_teacher_profiles SET
        email = COALESCE(${user.email}, email),
        name = COALESCE(${user.name}, name),
        path = ${nextPath},
        lang = ${nextLang},
        completed = ${JSON.stringify(completed)}::jsonb,
        xp = ${JSON.stringify(xp)}::jsonb,
        extras = ${JSON.stringify(extras)}::jsonb,
        updated_at = now()
      WHERE user_id = ${user.id}
      RETURNING path, lang, completed, xp, extras
    `) as ProfileRow[];

    return toResponse(user, rows[0] ?? { ...row, path: nextPath, lang: nextLang, completed, xp, extras });
  } catch {
    return fail(500, "internal_error");
  }
}
