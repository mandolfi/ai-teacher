/**
 * Pure builder for the user's data export (GDPR-style self-service).
 * Everything AI Teacher stores about a user, in one JSON document:
 * profile, completed steps, XP, review cards, bookmarks, activity days
 * and daily-challenge state. No secrets, no other users' data.
 * Unit-tested in scripts/test-daily-glossary.mjs.
 */
import { sanitizeExtras, type Extras } from "./extras";

export interface ExportInput {
  user: { id: string; name: string | null; email: string | null };
  profile: { path: string | null; lang: string | null } | null;
  completed: unknown;
  xp: unknown;
  extras: unknown;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface AccountExport {
  app: "ai-teacher";
  exportVersion: 1;
  exportedAt: string;
  account: { id: string; name: string | null; email: string | null };
  profile: { path: string | null; lang: string | null } | null;
  progress: {
    completedSteps: string[];
    xpByStep: Record<string, number>;
    totalXp: number;
  };
  reviewCards: Extras["review"];
  bookmarks: string[];
  activityDays: string[];
  dailyChallenges: Extras["daily"];
  labHintsUsed: Record<string, number>;
  welcomeTourSeen: boolean;
  rewards: Extras["game"];
  recordCreatedAt: string | null;
  recordUpdatedAt: string | null;
}

function cleanCompleted(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((v): v is string => typeof v === "string"))].sort();
}

function cleanXp(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === "number" && Number.isFinite(v)) out[key] = v;
  }
  return out;
}

export function buildAccountExport(input: ExportInput, now: Date): AccountExport {
  const extras = sanitizeExtras(input.extras);
  const xpByStep = cleanXp(input.xp);
  return {
    app: "ai-teacher",
    exportVersion: 1,
    exportedAt: now.toISOString(),
    account: { id: input.user.id, name: input.user.name, email: input.user.email },
    profile: input.profile
      ? { path: input.profile.path, lang: input.profile.lang }
      : null,
    progress: {
      completedSteps: cleanCompleted(input.completed),
      xpByStep,
      totalXp: Object.values(xpByStep).reduce((a, b) => a + b, 0),
    },
    reviewCards: extras.review,
    bookmarks: Object.entries(extras.bookmarks)
      .filter(([, m]) => m.at > 0)
      .map(([key]) => key)
      .sort(),
    activityDays: extras.activityDays,
    dailyChallenges: extras.daily,
    labHintsUsed: Object.fromEntries(
      Object.entries(extras.hints).map(([key, h]) => [key, h.level])),
    welcomeTourSeen: extras.tourDoneAt > 0,
    rewards: extras.game,
    recordCreatedAt: input.createdAt ?? null,
    recordUpdatedAt: input.updatedAt ?? null,
  };
}

/** Confirmation phrase the user must type to delete the account. */
export const DELETE_CONFIRMATION = "DELETE";

export function isDeleteConfirmed(value: unknown): boolean {
  return typeof value === "string" && value.trim().toUpperCase() === DELETE_CONFIRMATION;
}
