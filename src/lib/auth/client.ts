"use client";

import { createAuthClient } from "@neon/auth/next";

/**
 * Browser auth client. With no URL argument it calls `/api/auth` on the
 * current origin, which is proxied to Neon Auth by
 * `src/app/api/auth/[...path]/route.ts`.
 */
export const authClient = createAuthClient();
