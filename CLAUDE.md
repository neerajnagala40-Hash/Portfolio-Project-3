# Instructions for Claude Code (Portfolio Project 3: MealMap)

**At the start of every session, read `PROGRESS.md`, then `PROJECT_SPEC.md`.** PROGRESS has the current phase, every decision and what's next; PROJECT_SPEC has the full agreed specification (the owner's original brief plus the agreed changes in Part B, which win where they differ). Update PROGRESS at the end of every phase and whenever a decision is made.

## Project rules (set by the owner, apply to every phase)
1. **Course tech only** (source: `../Coding Ninjas - What I Learned.pdf`): React 19, ReactDOM, JSX, Vite, react-router-dom, Redux Toolkit + react-redux (and custom middleware), Context API, all the hooks in the brief, React 19 `useActionState` / `useOptimistic` / `useFormStatus`, Axios, Firebase Firestore, styled-components, classnames, Node's built-in test runner (`node:test`, `node:assert`), npm scripts, Git/GitHub, Render. About 5–10% flexibility. If anything outside this seems needed, **stop and ask first**.
   - **Owner-approved exception:** Firebase **Anonymous Authentication** only (2026-12-19), to secure Firestore. No other Firebase Auth providers.
   - **Not allowed:** TypeScript, Next.js or any other framework, Tailwind, Bootstrap, Sass, UI component libraries (MUI, Chakra…), chart libraries, test libraries (Jest, Vitest, React Testing Library, Cypress, Playwright…), Redux alternatives (Zustand, React Query…), lodash, GitHub Pages, an own backend.
   - When a course tool and a new tool both fit, **use the course tool**.
2. **Function declarations**, not arrow functions, everywhere, including components, hooks, reducers, thunks, callbacks and styled-components interpolations: `list.filter(function isVegetarian(r) { return r.category === 'Vegetarian'; })`. Class methods are fine.
3. **Explain after each phase** in plain, non-technical words: what was built, why, and one thing the owner can change to understand it.
4. **Comment decisions in code**: a short "why" wherever a design choice is made.
5. **INTERVIEW_GUIDE.md is written alongside the code**: the 11 sections from `../Project Interview Guide Checklist for every project.pdf`, adapted to this project. Log real problems in §10 as they happen. Add every genuinely relevant question to §11 (no fixed count; the checklist asks for at least 30–40) and rate each one's complexity out of 5:
   - 1: recall
   - 2: explain a choice
   - 3: how it works, plus a trade-off
   - 4: deeper mechanics or a debugging story
   - 5: design under constraints or scaling
6. **README.md is for recruiters**: what it does, tech stack, screenshots, live link, how to run.
7. **Commit after every working phase** with a clear message. **Push policy (owner, 2026-12-19):** all phases (1–8) are built and committed locally; nothing is pushed until the owner has reviewed the project and tested it in the browser. Then the public repo `Portfolio-Project-3` is created and pushed, deployed on Render, and the checkpoint branch `v1-live` is created.
8. **Autonomy:** complete Phases 1–8 without stopping. Ask only when the owner is genuinely needed (Firebase project creation in Phase 4, a decision outside this spec, a login, a push).

## Fixed decisions (don't revisit without asking)
- Vite build; Render publishes `dist/`, with a rewrite `/*` → `/index.html` for the browser router.
- Styling with styled-components and a theme object (light and dark tokens). No CSS frameworks.
- Firestore data lives under `users/{uid}/…`; security rules allow each anonymous user only their own data.
- Firebase config comes from `VITE_FIREBASE_…` env variables; `.env.local` is never committed.
- Pure logic (slices, selectors, merging, parsing, filtering, dates, validation) lives in plain `.js` files with no JSX and no DOM, Firebase or Axios calls inside, so `node:test` can test it.
- Git identity: "Neeraj Nagala" with the GitHub noreply email (`285276624+neerajnagala40-Hash@users.noreply.github.com`), set locally in this repo; never the personal email. Repo: `Portfolio-Project-3`, public.

## Lessons carried over from Projects 1 and 2
- Check every colour against **every** background it sits on, in **both** themes (WCAG AA 4.5:1 for text; 3:1 for control borders and meaningful graphics).
- One focus-ring rule using a theme token; check it by tabbing (date inputs need `:focus-within`).
- Test at 360 / 768 / 1024 / 1440px. Test keyboard-only. Run Lighthouse on the production build (`npm run build && npm run preview`), not the dev server.
- External services fail: every request needs a timeout and loading, empty and error states with Retry.
- Reserve space for content rendered after load to avoid layout shift (CLS).
- Before deploying, rehearse Render's build from a **fresh clone** (only committed files exist there). Keep test screenshots out of the repo.
- Serve a Content Security Policy and check the app under it before deploying.

## Commands
- `npm run dev`: Vite dev server (http://localhost:5173)
- `npm test`: runs all tests with `node --test "tests/**/*.test.js"` (a folder argument does not work)
- `npm run build` / `npm run preview`: production build and a local preview of it, served with the same security headers as Render (`security-headers.js`; `render.yaml` must stay in step, a test checks this)
- Without `.env.local`, the app saves to localStorage and shows a banner; with it, Firestore + anonymous auth
