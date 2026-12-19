# MealMap: Progress

**Current status:** Phases 1–8 ✅ built, tested and committed locally (2026-12-19). **Firebase connected and tested ✅** (owner's project, 2026-12-19). **LIVE ✅** https://mealmap-m9pk.onrender.com · repo https://github.com/neerajnagala40-Hash/Portfolio-Project-3 (`main` + `v1-live`), 2026-12-19. Project 3 complete. Earlier steps: (2) review and test in the browser with `TESTING.md`, (3) OK to create the public repo, push, deploy on Render and create `v1-live`. Nothing is pushed yet.

---

## Phase checklist

| Phase | What | Status | Date |
|---|---|---|---|
| 0 | Planning: course check, decisions, spec, CLAUDE, PROGRESS, guide skeleton | ✅ Done | 2026-12-19 |
| 1 | Vite + React 19 setup, git, router (nested routes, lazy pages, Not found), layout, ThemeContext + styled-components theme, `node:test` | ✅ Done | 2026-12-19 |
| 2 | Redux store + logger middleware, recipes slice (createAsyncThunk + Axios + TheMealDB), filter combining + paging logic, tests | ✅ Done | 2026-12-19 |
| 3 | Discover (debounced search, filters, paging, states) + recipe detail `/recipes/:id` | ✅ Done | 2026-12-19 |
| 4 | Firebase anonymous auth + Firestore favourites and planner (onSnapshot), security rules, two-tab sync. Firebase project still to be created by the owner | ✅ Done | 2026-12-19 |
| 5 | Shopping list (Map merge) + useOptimistic planner + custom recipe form (useActionState + useFormStatus) | ✅ Done | 2026-12-19 |
| 6 | Performance pass (memo, useCallback, useMemo, lazy, Profiler, bundle size) | ✅ Done | 2026-12-19 |
| 7 | Quality pass + `TESTING.md` | ✅ Done | 2026-12-19 |
| 8 | README + `render.yaml` + guide finished + fresh clone → owner review → push → Render → `v1-live` | ✅ Done (live) | 2026-12-19 |

---

## Decisions made (and who decided)

| Topic | Decision | Who / when |
|---|---|---|
| Folder name | Renamed to "Portfolio Project 3" by the owner | Owner, 2026-12-19 |
| Database security | Firebase **Anonymous Authentication** + rules limiting each user to `users/{uid}` (option (a)); owner-approved exception to "course only" | Owner, 2026-12-19 |
| Push policy | Build all phases locally, owner reviews and tests, then create repo, push, deploy, `v1-live` (same as Project 2) | Owner, 2026-12-19 |
| Autonomy | Claude completes all phases; stops only when the owner is truly needed | Owner, 2026-12-19 |
| Where work continues | Planning saved here; the owner opens a new session in this folder to start Phase 1 | Owner, 2026-12-19 |
| Other choices | Delegated to Claude ("take the best for the project and portfolio"); recorded below and in PROJECT_SPEC Part B | Owner, 2026-12-19 |
| Tests | `node:test` for pure logic in plain `.js` files; components checked in the browser; no test libraries | Claude (delegated), 2026-12-19 |
| Code style | Function declarations everywhere, including styled-components interpolations | Claude (delegated, owner's known preference), 2026-12-19 |
| DSA | Map merge (hashing), Set intersection for filters, Set for favourites, sorting the shopping list | Claude (delegated), 2026-12-19 |
| Paging | Client-side, 12 per page, "Show 12 more" button | Claude (delegated), 2026-12-19 |
| Routing | `createBrowserRouter` with real paths; Render rewrite to `index.html` | Claude (delegated), 2026-12-19 |
| Firebase config | `VITE_FIREBASE_…` env variables; `.env.local` not committed; `.env.example` committed | Claude (delegated), 2026-12-19 |
| Quantities | Same-unit amounts added; mixed units listed side by side | Claude (delegated), 2026-12-19 |
| Weeks | Monday–Sunday weeks keyed by the Monday's date; previous/next | Claude (delegated), 2026-12-19 |
| Repo | `Portfolio-Project-3`, public, `main` + `v1-live` | Claude (delegated), 2026-12-19 |
| Course coverage | Reverse check of the course PDF found 8 unused-but-fitting skills; all 8 added (PROJECT_SPEC B19–B26): useReducer, classnames, useContext hook, custom error class, regex parser, full node:test, dev/prod environments, prop drilling write-up | Owner, 2026-12-19 |
| Cloud adapter | Firestore and a localStorage fallback behind one interface (`services/cloud.js`); Firebase SDK loaded by dynamic import | Claude (delegated), 2026-12-19 |
| `startTransition` | Imported from React to run `useOptimistic` updates outside a form (React 19 Actions); a function, not a new library | Claude (delegated), 2026-12-19 |
| Lighthouse | Run with `npx lighthouse` (temporary, not a project dependency), as in Project 2 | Claude, 2026-12-19 |
| No stops | Build Phases 1–8 without stopping; Firebase code is written against env variables and the app runs without them (cloud features show a "not connected" banner), so the Firebase project is created at the final review | Owner + Claude, 2026-12-19 |

---

## Facts checked during planning (2026-12-19)
- Every tool in the brief appears in the course PDF (React 18/19, Vite, hooks, React 19 features, React Router, Redux Toolkit + middleware, styled-components, classnames, Axios, Firestore). Firebase Auth does not (hence the owner-approved exception).
- TheMealDB free key `1` works: `search.php?s=`, `filter.php?i=` / `?c=` / `?a=`, `lookup.php?i=`. Filters take one value per request and return only id, name and thumbnail; there's no paging.
- Local Node is v24 (Vite needs 20.19+ or 22.12+).

---

## Phase results (2026-12-19)
- **Phase 1:** Vite 8 + React 19, `createBrowserRouter` with lazy pages, layout, ThemeContext + `useTheme`, styled-components tokens; contrast test (46 pairs). Challenge: `node --test tests/` needs a glob.
- **Phase 2:** `makeStore` factory, logger middleware (dev only), recipes slice (`searchRecipes` with Set intersection, cached `fetchRecipeById`, filter options), `RecipeApiError`. Challenge: TheMealDB's cuisine filter wants the country ("India"), so options are `{ label, value }`.
- **Phase 3:** Discover (debounce, abort + requestId, chips, lazy ingredient list, paging, skeletons) and recipe detail. Challenge: StrictMode + abort + `condition` left the page loading for ever.
- **Phase 4:** cloud adapter (Firestore with anonymous auth, localStorage fallback), favourites/planner/custom/sync slices, `useCloudSync`, `SyncBanner`, `firestore.rules`, Favourites page. Two-tab sync verified (local mode).
- **Phase 5:** quantity parser (regex), shopping merge (Map), planner with `useOptimistic` + `<dialog>` picker, shopping page, custom recipe form (`useActionState`, `useFormStatus`, `useReducer`), two-step delete. Challenge: dialog cleanup closed the picker at once.
- **Phase 6:** Profiler + dev render counter: Show 12 more renders only 12 cards; one card per favourite toggle; none on theme switch. Firebase chunk on demand.
- **Phase 7:** shared security headers (`security-headers.js` → `vite preview` + `render.yaml`, test keeps them equal); sweep at 4 widths × 7 routes × 2 themes (no issues), keyboard walk, CSP (no violations); Lighthouse fixes (CLS 0.19 → 0, a11y 95 → 100, SEO 92 → 100). Challenge: stretched photos (`height: auto`). `TESTING.md`.
- **Phase 8:** README (6 screenshots), MIT LICENSE, `render.yaml`, guide complete (48 questions, 6 challenges), fresh-clone rehearsal.

## Owner steps still needed
1. **Firebase (about 10 minutes):** console.firebase.google.com → Add project (Analytics not needed) → Build → **Authentication** → Get started → Sign-in method → **Anonymous** → Enable. Build → **Firestore Database** → Create database (production mode, a nearby region). **Rules** tab → paste `firestore.rules` → Publish. Project settings → Your apps → **Web** (`</>`) → register "MealMap" (no Hosting) → copy the six config values into `.env.local` (copy `.env.example`). Then Claude runs TESTING.md §12.
2. **Review:** `npm run dev`, go through `TESTING.md`.
3. **OK to push:** Claude creates the public repo `Portfolio-Project-3`, pushes `main`, deploys on Render (Blueprint from `render.yaml`; the owner logs in and adds the six `VITE_FIREBASE_…` values), adds the Render domain to Firebase → Authentication → Settings → Authorized domains, checks the live site, then creates `v1-live`.

## How to resume

1. Open a terminal (or Cursor) in this folder:
   ```bash
   cd ~/Downloads/"Portfolio Projects"/"Portfolio Project 3"
   claude
   ```
2. Say: **"Read PROGRESS.md and continue from 'Owner steps still needed'."**

---

## Session log

### 2026-12-19: Phase 0 (planning), started from the Project 2 folder
- Owner pasted the Project 3 brief (kept word for word in PROJECT_SPEC Part A).
- Checked the brief against the course PDF and the Interview Guide checklist; checked TheMealDB's API.
- Proposed 9 phases (0–8) and listed how Project 3 differs from Projects 1–2.
- Owner decided: anonymous auth (option (a)), the Project 2 push policy, full autonomy, and delegated the rest. Decisions written into PROJECT_SPEC Part B, CLAUDE.md and this file; INTERVIEW_GUIDE.md skeleton created with the planning decisions.

### 2026-12-19: Phases 1–8 (build session)
- Owner asked for a reverse course check; 8 unused-but-fitting course skills found and all added (PROJECT_SPEC B19–B26).
- Built Phases 1–8 without stopping; each phase committed. The Chrome extension wasn't connected, so browser checks used scripted headless Chrome (DevTools Protocol, scratch scripts outside the repo).
- 129 tests pass. Firebase code is written and builds, but is untested against a real project until the owner creates it.
- Owner created the Firebase project (Spark plan; anonymous auth, Firestore, rules published, web app registered) with step-by-step help; the console now groups products as Security / Databases & Storage instead of Build. `.env.local` was pasted in JavaScript form (quotes, commas, spaces) and cleaned to `NAME=value`.
- Firebase checks passed (TESTING.md §12 results): live two-tab sync, optimistic planner, ticks, custom recipe save/delete, per-browser isolation, rules return 403 for every forbidden read/write.
- Owner reviewed locally (`npm run dev` works) and approved publishing. Created the public repo `Portfolio-Project-3`, pushed `main`, created and pushed `v1-live` at the same commit. Checked on GitHub: public, default branch `main`, screenshots present, `.env.local` absent, no Firebase key anywhere in history.
- Owner deployed on Render as a Blueprint (Firebase values added in Render): https://mealmap-m9pk.onrender.com. Live checks: routes, rewrite, headers, brotli, caching, Firebase sync and rules all fine. Found and fixed two live-only issues (CSP console error from Firebase's Google sign-in helper; double anonymous sign-up), plus card photos capped at 350px. Live Lighthouse: A11y / Best practices / SEO 100 everywhere, Performance 83–97, CLS 0. README got the live link; `v1-live` moved to the final commit. 131 tests.
