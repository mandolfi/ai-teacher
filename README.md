# 🎓 AI Teacher

**Learn AI with interactive labs** — a free service with two paths, in
**English (default), Italian and German**:

- **Base**: 20 simple lessons for middle-school students, 5 chapters, easy
  lab challenges at the end of each chapter.
- **Advanced**: 100 AI concepts for final-year students and the seriously
  curious, 10 chapters, 22 hands-on lab challenges.

The public landing page explains the service; lessons live behind a free
account (Google or email/password via Neon Auth). After signing in you
choose your path — and can switch later. Progress, XP and badges are saved
on your account in Neon Postgres and sync across devices. No tracking, no ads.

From linear regression to Transformers, from KNN to AI agents, MCP servers,
multi-agent systems and agent harnesses, all the way to hallucination,
guardrails and the EU AI Act.

## What's inside

- **100 lessons** in 10 chapters:
  1. Foundations & Data
  2. Learning Paradigms
  3. Classic ML Algorithms
  4. Neural Network Basics
  5. Deep Architectures
  6. Language Models
  7. Agents & Tools (incl. MCP, multi-agent systems, agent harness)
  8. Memory, Retrieval & Evaluation (incl. RAG)
  9. Perception & Applications
  10. Safety, Ethics & Deployment (incl. the EU AI Act)
- Every lesson: the key idea, a real-world example, how it works in 3 steps,
  a common misconception, **3 things to take away**, a mini-quiz with
  feedback, and a **step-by-step explainer animation** with concrete values:
  play, pause, step forward/back, narrated captions in all three languages —
  for **all 100 concepts**.
- **22 lab-challenges close the chapters** — the labs *are* the chapter
  challenges: after each chapter's 10 lessons, one or more interactive
  simulations with a measurable goal, XP and unlocking. Real computation in
  your browser, not quizzes: build a dataset (leakage, balance, metrics),
  overfitting curves, Q-learning in a gridworld, KNN, k-means, decision
  trees, regression, PCA, gradient descent, train a neural network live,
  RNN memory, diffusion denoising, attention Q/K/V, sampling temperature,
  tokenization + embeddings, an agent simulator (MCP tools, prompt
  injection, harness guardrails), multi-agent orchestration, a RAG pipeline,
  confusion-matrix thresholds, CNN convolution, fairness metrics, and a final
  safe-AI simulation.
- **Gamification**: XP (with first-try bonus), levels, badges, sequential
  unlocking, an "Explore everything" mode for free review, and concept search.
- **Review mode**: spaced-repetition flashcards (Leitner boxes) generated
  from the 3 takeaways and quiz of every completed lesson, in both paths.
  Cards you know return later (up to 30 days); missed cards return tomorrow.
- **Profile & statistics**: total XP, level, day streak, per-chapter
  completion for both paths, badges, bookmarks (☆ on any lesson/lab), and a
  printable/shareable certificate for completed chapters and paths.
- **Search & filters** across both paths, with done/to-do/bookmarked filters.
- **PWA/SEO**: installable web app manifest with icons, sitemap, robots,
  OpenGraph metadata and a trilingual 404 page.
- **Accounts & sync**: Neon Auth (Google SSO + email/password), path choice
  (Base/Advanced), progress in Neon Postgres, one-time migration of any
  previous `localStorage` progress at first login. No tracking, no ads.
- **Daily challenge**: one small goal per day (review cards, next lesson or
  lab, a bookmark), chosen deterministically from the date and your path,
  detected from real actions, +15 XP bonus once a day.
- **Glossary**: 60 AI terms with short definitions in EN/IT/DE, alphabetical
  and path filters, each linked to its lesson.
- **Lesson narration**: listen to any lesson read aloud section by section
  with the browser's built-in voices (EN/IT/DE) — no external service.
- **Your data, your control**: download everything stored about you as JSON
  from your profile, or delete your account and data self-service with a
  typed confirmation.
- **Quiz bank**: 3 questions per lesson in both paths (120 lessons x 3
  languages x 3 = 1,080 questions), rotating by day so revisiting a lesson
  really tests you; XP only for the first completion, no farming.
- **Lab hints**: 3 progressive hints for every one of the 27 lab challenges
  (concept -> strategy -> almost the move, never the exact solution),
  shown as a count and never costing XP.
- **Welcome tour**: four skippable screens at first login, replayable from
  the profile.
- **Offline mode**: a conservative, versioned service worker — network-first
  pages, cache only for static assets and already-opened lesson chunks,
  never for API/auth/progress — with a trilingual offline page.
- **Printable chapter sheets**: key idea + 3 takeaways per lesson with lined
  note space, for every chapter of both paths.
- **Security headers** on every route (CSP, nosniff, referrer policy,
  frame denial, permissions policy). The CSP is intentionally prudent until
  Google login is verified in production — then tighten it (see checklist).

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
npm run typecheck  # tsc --noEmit
npm test         # engine/logic tests + scene coverage + content validation
```

GitHub Actions (`.github/workflows/ci.yml`) runs install, typecheck, tests
and a production build on every push to `main` and on pull requests — the
code is verified on GitHub even without a deployment.

Requires Node.js ≥ 20.9 (Next.js 16). Deploys on Vercel (every push to
`main` redeploys). Production needs these environment variables (see
`.env.example`): `DATABASE_URL`, `NEON_AUTH_BASE_URL`,
`NEON_AUTH_COOKIE_SECRET`. Without them the app still builds and the public
pages render; sign-in and account sync need the real values. The production
origin must be added as a trusted domain in Neon Auth, and Google sign-in
needs your own Google OAuth credentials for production (Neon's shared keys
are development-only).

## Environment variables

Names only — values live in Vercel (Production + Preview), never in git:

| Variable | Used for |
|---|---|
| `DATABASE_URL` | Neon Postgres (profile, progress, review/bookmarks) |
| `NEON_AUTH_BASE_URL` | Neon Auth (Managed Better Auth) endpoint |
| `NEON_AUTH_COOKIE_SECRET` | Session cookie signing secret |

Copy `.env.example` to `.env.local` for local development with real values;
without them the public pages and build still work, sign-in/sync do not.

## Launch checklist

- [ ] Add the production origin (e.g. `https://ai-teacher-lyart.vercel.app`)
      as a **trusted domain** in Neon Auth, or sign-in fails with
      "Invalid origin".
- [ ] Replace Neon's shared Google keys (development only) with your own
      Google OAuth credentials in Neon Auth.
- [ ] Decide on a custom domain and update `metadataBase`, sitemap and
      robots URLs to match.
- [ ] Review `/privacy` and `/terms` (minors/parental consent: digital
      consent age is 14 in Italy, 16 in Germany) and add a contact address.
- [ ] Verify email delivery for sign-up verification / password reset.
- [ ] After the first production deployment, verify Google login and account
      deletion end-to-end, then tighten the CSP in `next.config.mjs`
      (nonces instead of `'unsafe-inline'`, explicit `connect-src`).

## Project structure

```
src/
  app/            Landing (/), login/signup, protected app (/app), legal pages,
                  auth + progress API routes
  proxy.ts        Route protection (only /app requires an account)
  components/     Landing, LoginForm, App (Advanced path), BasePath (Base
                  path), Review (flashcards), Profile (stats/certificates/
                  account), Glossary, Narrator (speech synthesis), Search
                  (both paths), Explainer + scenes/ (step animations),
                  labs/ (22 labs)
  lib/            auth/ (Neon Auth server+client), db.ts (Neon Postgres),
                  sim.ts + labs/ (pure simulation engines, unit-tested),
                  review.ts / stats.ts / extras.ts / daily.ts (spaced
                  repetition, statistics, synced state, daily challenge),
                  account-export.ts, load-concept.ts (per-chapter loading)
  data/
    types.ts      Content schema (Concept, Quiz, ...)
    i18n.ts       Advanced-path UI strings EN/IT/DE
    site-i18n.ts  Landing/legal strings EN/IT/DE
    base.ts       Base path: 20 lessons, 5 chapters, 5 easy lab challenges
    labs.ts       Advanced lab-challenge metadata
    glossary.ts   60 glossary terms EN/IT/DE, linked to lessons
    quiz-bank/    +2 quiz questions per lesson (ch01..ch10, base)
    lab-hints.ts  3 progressive hints x 27 labs x 3 languages
    concepts-meta.ts / base-meta.ts
                  GENERATED lightweight metadata (titles/ids) for the app
                  shell — regenerate with `node scripts/gen-meta.mjs` after
                  editing lesson titles; full content loads per chapter
    concepts/     Advanced lessons, one file per chapter (ch01.ts … ch10.ts)
```

Content is fully separated from code: each concept is a data card with
`en` / `it` / `de` texts, an icon, a colour and a step-by-step scene.
Adding a concept means adding a card to a chapter file — no component
changes needed.

## Roadmap

- [x] Advanced: 100 concepts × 3 languages, 22 lab challenges, animations 100/100
- [x] Public landing, Base path (20 lessons), Neon Auth login, path choice,
      account progress sync
- [x] Review flashcards, profile/statistics/certificates, bookmarks,
      cross-path search, PWA/SEO, GitHub Actions CI
- [x] Daily challenge, glossary, lesson narration, data export/account
      deletion, security headers, per-chapter content code-splitting
- [ ] Custom domain + own Google OAuth credentials for production
- [ ] Per-concept pages with shareable URLs (`/en/mcp-servers`, …) for SEO
- [x] Quiz bank (3 questions/lesson), lab hints, welcome tour, offline
      mode, printable chapter sheets, content-quality validation
- [ ] Class leaderboards, teacher mode: assign chapters

## License

Free for everyone to learn from. Content © the AI Teacher contributors.
