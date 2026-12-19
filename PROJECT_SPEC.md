# MealMap: Recipe & Meal Planner — Agreed Specification

Part A is the owner's original brief, word for word. Part B lists every change and detail agreed in planning on 2026-12-19. **Where A and B differ, B wins.**

---

## Part A: Original brief (owner)

**Complexity:** ★★★☆☆ Hard for a frontend-only app (advanced React, global state, live cloud data)
**Goal:** Show React skill well beyond tutorials — Redux Toolkit, routing, performance, React 19 features, real-time Firestore.
**Estimated time:** 3 weeks
**Resume:** ✅ Yes

### Tech stack (course only)
- React 19, ReactDOM, JSX, Vite
- React Router (react-router-dom: createBrowserRouter, nested routes, Outlet, useParams, Link)
- Redux Toolkit (createSlice, configureStore, createAsyncThunk), react-redux (useSelector, useDispatch), custom Redux middleware
- Context API (theme)
- Hooks: useState, useEffect, useReducer, useRef, useMemo, useCallback, React.memo, lazy
- React 19: useActionState, useOptimistic, useFormStatus
- Axios (public recipe API, e.g. TheMealDB)
- Firebase Firestore (saved recipes and weekly plans, live with onSnapshot)
- styled-components, classnames
- Git + GitHub, Render

**Not used (and why):** no Firebase Auth (not covered in course — a simple local profile ID is used; real auth is shown in Projects 4–6); no own backend (this project focuses on frontend; Firestore is the backend-as-a-service); no TypeScript.

### Features
1. **Discover** — search recipes, filter by category / cuisine / ingredient, infinite or paged results
2. **Recipe detail** — `/recipes/:id`: ingredients, steps, video link, add to plan
3. **Favourites** — saved in Firestore, synced live
4. **Weekly planner** — 7 days × breakfast / lunch / dinner grid; assign recipes
5. **Shopping list** — auto-generated from the week's plan; merges duplicate ingredients; check-off items
6. **Theme** — light/dark via Context API
7. **Optimistic UI** — planner changes appear instantly (useOptimistic) before Firestore confirms
8. **Forms** — "create custom recipe" form using useActionState + useFormStatus

### Architecture
```
src/
  app/store.js            (configureStore + logger middleware)
  features/recipes/       (recipesSlice with createAsyncThunk, components)
  features/planner/       (plannerSlice, Firestore sync)
  features/shopping/
  context/ThemeContext.jsx
  routes/                 (lazy-loaded route components)
  services/api.js, firebase.js
  components/             (shared, React.memo where useful)
```

### Performance work (explain each in the Interview Guide)
- `React.memo` on recipe cards; `useCallback` for handlers passed to them
- `useMemo` for filtered/sorted lists and the merged shopping list
- Route-level `lazy` loading
- Debounced search input (useRef + useEffect)

### DSA used
- **Hashing** (Map keyed by ingredient name) to merge shopping-list quantities in O(n)

### Build phases
1. Vite setup, router, layout, theme context
2. Redux store + recipes slice with createAsyncThunk
3. Discover + detail pages
4. Firestore: favourites + planner with onSnapshot
5. Shopping list + optimistic updates + React 19 forms
6. Performance pass, deploy, README, Interview Guide

### Done when
- Planner and favourites persist and update live across two open tabs
- No unnecessary re-renders on recipe cards (checked with React DevTools)
- Live on Render; README and INTERVIEW_GUIDE.md complete

---

## Part B: Agreed changes and details (planning, 2026-12-19)

### 1. Decisions made by the owner
| # | Decision | Why |
|---|---|---|
| B1 | **Firebase Anonymous Authentication** replaces the "local profile ID" (owner chose option (a), 2026-12-19). Users never see a login screen; each browser silently gets its own Firebase user id (`uid`). Firestore security rules only let a user read and write `users/{their uid}/…` | Without any auth, the public Firebase config would let anyone read or change everyone's data. This is a small, owner-approved step outside the course (within the 5–10% flexibility). Real sign-in (email/password, JWT) is still shown in Projects 4–6 |
| B2 | **Push policy (same as Project 2):** all phases are built and committed locally without stopping. The owner reviews and tests in the browser at the end; only then is the public repo `Portfolio-Project-3` created and pushed, deployed on Render, and the checkpoint branch `v1-live` created | Owner's choice, 2026-12-19 |
| B3 | **Autonomy:** Claude completes Phases 1–8 alone and stops only when the owner is truly needed (Firebase project creation in Phase 4, final review, push, Render login) | Owner's choice, 2026-12-19 |

### 2. Decisions delegated to Claude by the owner ("take the best for the project and portfolio")
| # | Decision | Why |
|---|---|---|
| B4 | **Tests:** pure logic (Redux slices and selectors, shopping-list merge, quantity parsing, filter combining, validation, week/date helpers) lives in plain `.js` files with no JSX and is tested with **Node's built-in `node:test` + `node:assert`** (`npm test`). Components are checked in the browser (scripted headless Chrome, React DevTools Profiler). No Vitest, Jest or React Testing Library | The course has no React testing tool; `node:test` is. Reducers are pure functions, so they test well without a browser |
| B5 | **Function declarations everywhere** (rule from Projects 1–2, and the owner's preference): components, hooks, reducers, thunks, event handlers, `.map`/`.filter` callbacks and styled-components interpolations (`${function textColor(props) { return props.theme.text; }}`). No arrow functions | Consistency with Projects 1–2 and the owner's style |
| B6 | **DSA, four uses instead of one:** (1) **Hashing:** a `Map` keyed by normalised ingredient name merges the shopping list in O(n). (2) **Set intersection:** TheMealDB filters by only one thing per request, so category + cuisine + ingredient results are combined by intersecting id `Set`s, O(n + m). (3) **Set membership:** favourite ids in a `Set` for O(1) "is this a favourite?" on every card. (4) **Sorting:** the shopping list sorted by name (`localeCompare`), O(n log n), with checked items last | Gives the guide's §7 real, explainable examples, like Project 2's three |
| B7 | **Paging:** TheMealDB has no paging, so results are paged in the browser: 12 per page with a **"Show 12 more"** button (not infinite scroll) | A button is keyboard- and screen-reader-friendly, and the footer stays reachable. Infinite scroll is noted as an alternative in the guide |
| B8 | **Real paths with `createBrowserRouter`** (`/recipes/52772`), not hash routes. Render gets a rewrite rule: `/*` → `/index.html` | Needed so a refresh or shared link works on a static host |
| B9 | **Firebase config in Vite env variables** (`VITE_FIREBASE_…` in `.env.local`, never committed; `.env.example` committed; set in Render's environment for the build) | A Firebase web config is not a secret, but keeping it out of the code is good practice and makes switching projects easy. Security comes from Auth + rules (B1), which the guide explains |
| B10 | **Shopping list quantities:** TheMealDB measures are free text ("1 cup", "200g", "pinch"). Amounts with the same unit are added (200 g + 300 g = 500 g); other measures are listed side by side ("2 cups + 1 tbsp"). Check-offs are saved in Firestore per week, live | Honest merging without pretending to convert every unit; the limitation is documented |
| B11 | **Weeks:** the planner shows one Monday–Sunday week, keyed like `2026-12-14`, with previous/next week buttons | Lets plans and shopping lists exist for more than one week |
| B12 | **Custom recipes** (the React 19 form) are saved in Firestore under the user, with ids prefixed `custom-` so they never clash with TheMealDB ids, and they can be planned like any other recipe | Makes the form a real feature, not a demo |
| B13 | **Theme:** light/dark through a `ThemeContext` (mode + toggle), saved in `localStorage`, starting from the system's `prefers-color-scheme`; styled-components' `ThemeProvider` passes the colour tokens | Context API as the brief asks; respects the user's setting |
| B14 | **Custom logger middleware** in Redux: logs each action and the time it took in development only | Shows how middleware works; quiet in production |
| B15 | **Failure states everywhere:** Axios requests with a timeout; loading, empty and error states with Retry for TheMealDB; Firestore offline/permission errors shown in a banner | Project 2 lesson: external services fail (Frankfurter went down twice) |
| B16 | **Security headers on Render** (Content Security Policy allowing only the site, TheMealDB, its image host and Firebase/Google domains; `nosniff`; referrer policy; no framing) | Carried over from Project 2 |
| B17 | **Deploy:** Render static site; build command `npm ci && npm test && npm run build`; publish directory `dist`; settings in `render.yaml` | A failing test stops the deploy, as in Project 2 |
| B18 | **Repo:** `Portfolio-Project-3`, public; branches `main` and `v1-live` | Same as Projects 1–2 |

### 2b. Course-coverage additions (owner approved all 8, 2026-12-19)
A reverse check (every course skill that suits a React app → is it used?) found 8 gaps. All use course skills only, no new packages.
| # | Addition | Where |
|---|---|---|
| B19 | **useReducer** | Ingredient rows of the custom recipe form (add / edit / remove rows); reducer in a plain `.js` file, tested |
| B20 | **classnames** | Ticked shopping items, today's planner column, active filter chips, active nav link |
| B21 | **useContext** made explicit | `useTheme()` custom hook reading `ThemeContext` |
| B22 | **Custom error class** `RecipeApiError` (kinds: `offline`, `timeout`, `not-found`, `server`) | Axios errors are turned into it so the UI shows the right message; tested |
| B23 | **Regular expressions** | Quantity parser splits "200g", "1 1/2 cups", "½ tsp" into amount + unit; tested |
| B24 | **Full node:test use** | Suites (`describe`), lifecycle hooks (`beforeEach`), async tests and negative tests, e.g. the recipe thunks run against a fake API (passed in as the thunk's `extra` argument) that succeeds, fails and times out |
| B25 | **Environments** (development vs production) | Logger middleware runs only when `import.meta.env.DEV`; documented in the guide |
| B26 | **Prop drilling and lifting state up** | Explained in the guide: where state is lifted (e.g. planner picker), where props are passed, and why Redux / Context replaces deep drilling |

### 3. Phases (the brief's 6, with quality and deploy separated, as in Project 2)
| Phase | Content |
|---|---|
| 0 | Planning: course check, decisions, PROJECT_SPEC / PROGRESS / CLAUDE / INTERVIEW_GUIDE skeleton |
| 1 | Vite + React 19 setup, git, router (nested routes, `Outlet`, lazy pages, Not found), layout, ThemeContext + styled-components theme, `node:test` set up |
| 2 | Redux store + logger middleware, recipes slice (`createAsyncThunk` + Axios + TheMealDB), filter-combining and paging logic, tests |
| 3 | Discover (debounced search, filters, paging, loading/empty/error states) + recipe detail (`/recipes/:id`, ingredients, steps, video link) |
| 4 | Firebase: anonymous auth, Firestore favourites + weekly planner with `onSnapshot`, security rules, live in two tabs. **Owner needed once:** create the Firebase project |
| 5 | Shopping list (Map merge, units, check-off), `useOptimistic` planner, custom recipe form (`useActionState` + `useFormStatus`) |
| 6 | Performance pass: `React.memo`, `useCallback`, `useMemo`, lazy routes, Profiler evidence, bundle size |
| 7 | Quality pass: 360/768/1024/1440px, keyboard, contrast in both themes, Lighthouse, failure paths, `TESTING.md` |
| 8 | README (recruiters), `render.yaml`, guide finished, fresh-clone rehearsal → **owner review** → push → Render → `v1-live` |

### 4. How Project 3 differs from Projects 1 and 2
- Project 1: multi-page site (Bootstrap + Gulp). Project 2: vanilla JS, zero packages, no build step. **Project 3: React with npm dependencies and a Vite build.**
- Data lives in a **cloud database (Firestore)**, synced live between tabs and devices, not in `localStorage`.
- **Real URL paths** instead of `#/` hashes (needs a rewrite rule on Render).
- **Redux Toolkit** replaces the hand-written AppState; **Context** handles the theme.
- **styled-components** instead of one plain CSS file; light **and** dark themes to check for contrast.
- First project with **authentication** (anonymous) and **database security rules**.

### 5. Owner intervention points
1. **Phase 4:** create a Firebase project with a Google login, enable Anonymous sign-in, create a Firestore database, register a web app and paste its config (Claude gives step-by-step instructions).
2. **After Phase 8:** review and browser testing (`TESTING.md`), then the OK to create and push the repo.
3. **Deploy:** Render login (Blueprint), and add the Firebase env variables in Render.
