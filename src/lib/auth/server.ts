import { createNeonAuth } from "@neon/auth/next/server";

/**
 * Neon Auth (Better Auth hosted by Neon) — server instance.
 *
 * Environment (set in Vercel Production + Preview):
 *   NEON_AUTH_BASE_URL       e.g. https://ep-….neonauth.…aws.neon.tech
 *   NEON_AUTH_COOKIE_SECRET  random string, >= 32 chars
 *
 * Locally / in CI those variables may be absent. `createNeonAuth()` validates
 * the cookie secret as soon as this module is evaluated (which happens during
 * `next build` page-data collection), so without a fallback a build with no
 * env would fail. The placeholders below are NOT secrets and are used ONLY
 * when the real variables are missing: any auth call made with them simply
 * fails against the non-existent `auth.invalid` host. In production the real
 * variables are present, so the placeholders are never used.
 */
const baseUrl = process.env.NEON_AUTH_BASE_URL?.trim();
const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET?.trim();

/** True only when both real env vars are present (i.e. auth can actually work). */
export const authConfigured: boolean = Boolean(
  baseUrl && cookieSecret && cookieSecret.length >= 32,
);

export const auth = createNeonAuth({
  baseUrl: baseUrl || "https://auth.invalid",
  cookies: {
    // Placeholder (>= 32 chars, public, non-secret) used only if the env var
    // is missing, so local builds succeed. Never used when the var is set.
    secret:
      cookieSecret && cookieSecret.length >= 32
        ? cookieSecret
        : "local-build-placeholder-not-a-secret-0000",
  },
});

export interface SessionUser {
  id: string;
  name: string | null;
  email: string | null;
}

/**
 * Current signed-in user, or null. Works in Server Components, Server Actions
 * and Route Handlers: the Next.js integration reads the request cookies
 * itself, so no headers argument is needed (see @neon/auth NEXT-JS.md).
 * Never throws and never leaks upstream error details to callers.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  if (!authConfigured) return null;
  try {
    const { data } = await auth.getSession();
    const user = data?.user;
    if (!user?.id) return null;
    return {
      id: String(user.id),
      name: user.name ? String(user.name) : null,
      email: user.email ? String(user.email) : null,
    };
  } catch {
    return null;
  }
}
