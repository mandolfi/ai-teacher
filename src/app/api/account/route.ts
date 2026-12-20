import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/server";
import { ensureSchema, sql } from "@/lib/db";
import { buildAccountExport, isDeleteConfirmed } from "@/lib/account-export";

export const dynamic = "force-dynamic";

/**
 * Self-service account data for the signed-in user.
 *
 * GET    -> downloadable JSON with everything stored about the user
 *           (profile, progress, XP, review cards, bookmarks, activity).
 * DELETE -> deletes the app data row (profile/progress/extras) after an
 *           explicit typed confirmation. The Neon Auth user itself is
 *           deleted by the client via the auth SDK right after this call;
 *           if that is not enabled server-side, the UI says so honestly.
 *
 * 401 signed out, 503 database not configured, 400 bad confirmation.
 * Error bodies are stable codes; no secrets in responses or logs.
 */

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

interface ProfileRow {
  path: string | null;
  lang: string | null;
  completed: unknown;
  xp: unknown;
  extras: unknown;
  created_at: string | Date | null;
  updated_at: string | Date | null;
}

const toIso = (v: string | Date | null): string | null =>
  v instanceof Date ? v.toISOString() : v;

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");
  if (!sql) return fail(503, "database_not_configured");
  try {
    await ensureSchema(sql);
    const rows = (await sql`
      SELECT path, lang, completed, xp, extras, created_at, updated_at
      FROM ai_teacher_profiles WHERE user_id = ${user.id}
    `) as ProfileRow[];
    const row = rows[0];
    const data = buildAccountExport(
      {
        user,
        profile: row ? { path: row.path, lang: row.lang } : null,
        completed: row?.completed ?? [],
        xp: row?.xp ?? {},
        extras: row?.extras ?? {},
        createdAt: toIso(row?.created_at ?? null),
        updatedAt: toIso(row?.updated_at ?? null),
      },
      new Date(),
    );
    return new NextResponse(JSON.stringify(data, null, 2), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": 'attachment; filename="ai-teacher-my-data.json"',
        "cache-control": "no-store",
      },
    });
  } catch {
    return fail(500, "internal_error");
  }
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");
  if (!sql) return fail(503, "database_not_configured");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "invalid_request");
  }
  const confirmation =
    body && typeof body === "object"
      ? (body as Record<string, unknown>).confirmation
      : null;
  if (!isDeleteConfirmed(confirmation)) {
    return fail(400, "confirmation_required");
  }

  try {
    await ensureSchema(sql);
    await sql`DELETE FROM ai_teacher_profiles WHERE user_id = ${user.id}`;
    return NextResponse.json({ deleted: true });
  } catch {
    return fail(500, "internal_error");
  }
}
