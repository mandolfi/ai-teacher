import { auth } from "./lib/auth/server";

/**
 * Only the learning app is protected. The landing page, login and legal
 * pages are public; lessons are never visible without an account.
 */
export default auth.middleware({
  loginUrl: "/login",
  publicRoutes: ["/", "/login", "/signup", "/forgot-password", "/reset-password", "/privacy", "/terms"],
});

export const config = {
  matcher: ["/app/:path*", "/choose-path/:path*"],
};
