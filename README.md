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
- **Accounts & sync**: Neon Auth (Google SSO + email/password), path choice
  (Base/Advanced), progress in Neon Postgres, one-time migration of any
  previous `localStorage` progress at first login. No tracking, no ads.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
for f in scripts/test-*.mjs; do node $f; done  # verify simulation engines
node scripts/validate-scenes.mjs  # verify 100/100 animation coverage
```

Requires Node.js ≥ 20.9 (Next.js 16). Deploys on Vercel (every push to
`main` redeploys). Production needs these environment variables (see
`.env.example`): `DATABASE_URL`, `NEON_AUTH_BASE_URL`,
`NEON_AUTH_COOKIE_SECRET`. Without them the app still builds and the public
pages render; sign-in and account sync need the real values. The production
origin must be added as a trusted domain in Neon Auth, and Google sign-in
needs your own Google OAuth credentials for production (Neon's shared keys
are development-only).

## Project structure

```
src/
  app/            Landing (/), login/signup, protected app (/app), legal pages,
                  auth + progress API routes
  proxy.ts        Route protection (only /app requires an account)
  components/     Landing, LoginForm, App (Advanced path), BasePath (Base
                  path), Explainer + scenes/ (step animations), labs/ (22 labs)
  lib/            auth/ (Neon Auth server+client), db.ts (Neon Postgres),
                  sim.ts + labs/ (pure simulation engines, unit-tested)
  data/
    types.ts      Content schema (Concept, Quiz, ...)
    i18n.ts       Advanced-path UI strings EN/IT/DE
    site-i18n.ts  Landing/legal strings EN/IT/DE
    base.ts       Base path: 20 lessons, 5 chapters, 5 easy lab challenges
    labs.ts       Advanced lab-challenge metadata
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
- [ ] Custom domain + own Google OAuth credentials for production
- [ ] Per-concept pages with shareable URLs (`/en/mcp-servers`, …) for SEO
- [ ] Class leaderboards, teacher mode: assign chapters, printable worksheets

## License

Free for everyone to learn from. Content © the AI Teacher contributors.
