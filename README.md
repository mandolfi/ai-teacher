# 🎓 AI Teacher

**100 AI concepts, explained properly** — a free, interactive learning path
for final-year school students and the seriously curious, in **English
(default), Italian and German**.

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
  a common misconception, **3 things to take away**, an animated SVG and a
  mini-quiz with feedback.
- **6 no-code challenge levels**: build a training set (Data Lab), classify
  with KNN, build a decision tree, design a neural network, design an agent
  with MCP servers + harness guardrails, and a final boss on attention,
  prompts and fact-checking.
- **Gamification**: XP (with first-try bonus), levels, badges, sequential
  unlocking, an "Explore everything" mode for free review, and concept search.
- Progress is saved in the browser (`localStorage`) — no account, no tracking.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

Requires Node.js ≥ 18.18. The site is a static-friendly Next.js app and
deploys on Vercel with zero configuration (every push to `main` redeploys).

## Project structure

```
src/
  app/            Next.js App Router entry (layout, page, global CSS)
  components/     App (map, HUD, lesson view), Challenges, ConceptAnimation
  data/
    types.ts      Content schema (Concept, Quiz, AnimKind, ...)
    i18n.ts       UI strings EN/IT/DE
    challenges-i18n.ts  Challenge text EN/IT/DE
    concepts/     Lesson content, one file per chapter (ch01.ts … ch10.ts)
```

Content is fully separated from code: each concept is a data card with
`en` / `it` / `de` texts, an icon, a colour and an animation family.
Adding a concept means adding a card to a chapter file — no component
changes needed. Animations are reusable, parameterised SVG families
(`network`, `attention`, `agent`, `shield`, …) in
`src/components/ConceptAnimation.tsx`.

## Roadmap

- [x] 100 concepts × 3 languages, 6 challenges, gamification, local progress
- [ ] More challenges (one per chapter: embeddings explorer, RAG builder,
      prompt-injection defence…)
- [ ] Per-concept pages with shareable URLs (`/en/mcp-servers`, …) for SEO
- [ ] Optional accounts with cross-device progress and class leaderboards
- [ ] Teacher mode: assign chapters, printable worksheets

## License

Free for everyone to learn from. Content © the AI Teacher contributors.
