# Interview Guide: MealMap (Portfolio Project 3)

> The code shows **what** exists. This guide records **why**, what was left out, and the trade-offs, so every decision can be explained in an interview.
> Written **alongside** the code, phase by phase.

**Progress:** Phases 0–8 ✅ · live at https://mealmap-m9pk.onrender.com (2026-12-19)

> **Adapted for a front-end app with a backend-as-a-service.** MealMap has no server of its own. §3 covers the **Firestore data design** (collections, document shapes, security rules); §4 covers the **external APIs** (TheMealDB, Firebase Auth/Firestore) and the app's own Redux API (slices, thunks, selectors).

---

## 1. Overview

**What it does:** search recipes from TheMealDB, open a recipe's ingredients, steps and video, save favourites, plan a week of breakfasts, lunches and dinners, and get an automatic shopping list with duplicate ingredients merged. Users can also write their own recipes. Favourites, plans, ticks and custom recipes live in Firestore and update live in every open tab.

**Who it's for:** anyone who plans meals for the week; for recruiters, a React app that goes well beyond tutorials (Redux Toolkit, routing, React 19 features, real-time cloud data, measured performance work).

**Main user flows:**
1. **Discover → recipe → plan:** search or filter, open a recipe, "Add to plan" (day + meal).
2. **Planner:** "+ Add" on a slot opens a dialog of favourites and own recipes; the choice shows instantly (optimistic) while the full recipe is fetched and saved.
3. **Shopping:** the week's ingredients merged into one list; tick items off in the shop; ticks sync to other tabs.
4. **Create:** the custom recipe form validates, saves to Firestore and opens the new recipe.
5. **Favourites:** heart any card; the Favourites page updates live.

**Numbers:** 7 routes, 5 Redux slices, 131 automated tests. Live Lighthouse (mobile): Accessibility / Best practices / SEO 100 on every page, Performance 83–97, CLS 0.

---

## 2. Architecture

```
Browser
 ├─ React 19 components (routes/, features/*/…jsx, components/)
 │    │ useSelector / useDispatch
 │    ▼
 ├─ Redux store (app/makeStore.js)  ── logger middleware (development only)
 │    slices: recipes · favourites · planner · customRecipes · sync
 │    thunks get services through the thunk "extra" argument:
 │      extra.api       → services/api.js (Axios → TheMealDB)
 │      extra.getCloud  → services/cloud.js → firestoreCloud.js (Firebase) or localCloud.js (localStorage)
 │    ▲
 │    │ live listeners (onSnapshot / storage event) dispatch "…Received" actions
 └─ features/sync/useCloudSync.js (started once in RootLayout)
 ThemeContext (Context API) → styled-components ThemeProvider (light/dark tokens)
```

```
src/
  app/            makeStore.js (factory), store.js (the app's store), loggerMiddleware.js
  context/        ThemeContext.jsx, useTheme.js
  routes/         router.jsx (createBrowserRouter, lazy pages), RootLayout, one file per page
  features/
    recipes/      recipesSlice.js (thunks + selectors), RecipeCard (memo), FilterBar, RecipeGrid
    favourites/   favouritesSlice.js, useFavourites (useCallback), FavouriteButton
    planner/      plannerSlice.js, AddToPlan, WeekNav, RecipePicker (<dialog>)
    custom/       customRecipesSlice.js, ingredientRowsReducer.js (useReducer), DeleteCustomRecipe
    sync/         syncSlice.js, useCloudSync.js, SyncBanner
  services/       api.js (Axios), cloud.js (adapter), firestoreCloud.js, localCloud.js, firebaseConfig.js
  lib/            pure logic: errors, recipeShape, filters, paging, quantity, shopping, dates, validation, options, images, themeMode, contrast, syncErrors
  theme/          tokens.js (colours), GlobalStyle.js
tests/            node:test files, one per logic module
```

**Where each pattern lives:**
- **Redux / Flux one-way flow:** a click dispatches an action → reducers compute new state → `useSelector` re-renders only the components whose selected data changed. Writes to the cloud don't change state directly: Firestore pushes the new snapshot back, and a `…Received` action stores it (the snapshot is the single source of truth, so two tabs can't disagree).
- **Middleware pattern:** `loggerMiddleware.js` is `store => next => action => …`, the same shape as Express middleware: see the action, pass it on with `next`, do work after.
- **Adapter pattern:** `cloud.js` hides whether Firestore or localStorage is in use; both expose the same ten methods.
- **Dependency injection:** thunks receive `api` and `getCloud` through `extra`, so tests pass fakes and the slice files never import Axios or Firebase.
- **Context:** the theme only. **Lifting state up / prop drilling:** the planner (below).

**Prop drilling and lifting state up (course topic, used on purpose):** the planner's picker and its 21 slots all need to know which slot is being filled, so that state (`picker`) is **lifted up** to `PlannerPage`, their closest common parent. The handlers (`onAdd`, `onRemove`) are then **passed down** two levels, `PlannerPage → DayCard → MealSlot`. For two or three levels, prop drilling is the clearest option: you can see where the data comes from. It becomes a problem when many layers only pass props through. That is why the theme uses **Context** (read everywhere) and favourites and plans use **Redux** (shared by distant pages).

**Environments (development vs production):** Vite sets `import.meta.env.DEV`. In development the store adds the logger middleware, `<Profiler>` measures the recipe grid, the card render counter runs, and StrictMode double-invokes effects to expose missing cleanups. In `npm run build`, all of those branches are removed (checked: the strings aren't in `dist/`). Firebase config comes from `VITE_FIREBASE_…` variables per environment (`.env.local` locally, Render's dashboard for production).

---

## 3. Data design (Firestore)

| Path | Shape | Why |
|---|---|---|
| `users/{uid}/favourites/{recipeId}` | `{ id, name, thumb, category, area, savedAt }` | A small copy of the recipe, so the Favourites page needs no API calls; `savedAt` (server timestamp) orders newest first |
| `users/{uid}/weeks/{mondayDate}` | `{ slots: { "mon-dinner": { id, name, thumb, ingredients[] } }, checked: { "garlic": true } }` | One document per week: one listener, one read. Slots carry the ingredients, so the shopping list needs no extra 21 API calls. Ticks are keyed by the same normalised name the merge uses |
| `users/{uid}/customRecipes/{custom-…}` | Same shape as API recipes, plus `custom: true`, `createdAt` | The rest of the app treats them like any recipe; the `custom-` prefix can never clash with TheMealDB's numeric ids |

**Writes:** `setDoc(…, { merge: true })` with nested maps changes one slot or one tick without overwriting the week; `deleteField()` removes a key. **Timestamps:** `serverTimestamp()` is `null` locally until confirmed, so snapshots are read with `{ serverTimestamps: 'estimate' }`.

**Security rules (`firestore.rules`):** every rule starts with `request.auth.uid == uid`, so a user only reaches their own subtree; everything else is denied by default. Writes are also checked: allowed fields only (`keys().hasOnly`), the document id must match the data, string lengths are capped, a week has at most 21 slots and 500 ticks, custom recipe ids must match `^custom-…`. The client validation (`lib/validation.js`) uses the same limits, so users see friendly messages before the rules ever say no.

**Offline:** Firestore's persistent IndexedDB cache with multi-tab support. Reads come from the cache instantly, writes made offline are queued, and listeners fire at once for local writes (latency compensation).

---

## 4. External APIs and module reference

**TheMealDB** (free key `1`, `https://www.themealdb.com/api/json/v1/1/`):

| Call | Used for | Notes |
|---|---|---|
| `search.php?s=` | Text search; empty `s` returns a starter set of 25 | Full meal objects |
| `filter.php?c=` / `?a=` / `?i=` | Category / cuisine / main ingredient | One value per request; returns only id, name, thumb (and sometimes area/country). **Cuisine filter matches the country** ("India"), not the adjective ("Indian"), see §10 #2. Ingredient names use underscores |
| `lookup.php?i=` | Recipe detail | `{ meals: null }` for unknown ids → `not-found` |
| `list.php?c=list` / `a=list` / `i=list` | Filter options | The ingredient list is large, so it's fetched on first focus of that field |
| Images: `…jpg/small`, `/medium`, `/large` | `srcset` on cards and the detail photo | Smaller files on phones |

Axios instance: one base URL, **10 s timeout**, `AbortController` signals from thunks. Every failure becomes a `RecipeApiError` with a `kind` (`offline`, `timeout`, `not-found`, `server`, `canceled`, `unknown`) and a message written for people.

**Firebase:** `signInAnonymously` + `onAuthStateChanged` (returning browsers keep their uid); Firestore `onSnapshot`, `setDoc`, `deleteDoc`, `deleteField`, `serverTimestamp`, `query`/`orderBy`. The SDK (~190 kB gzipped) is a **dynamic import**, in its own chunk, loaded only when cloud sync starts.

**Redux API (the app's own):**

| Slice | State | Actions / thunks | Selectors |
|---|---|---|---|
| `recipes` | `query`, `results`, `status`, `error`, `currentRequestId`, `loadedKey`, `visibleCount`, `details`, `options` | `queryChanged`, `filtersCleared`, `showMore`; thunks `searchRecipes`, `fetchRecipeById` (cached via `condition`), `fetchFilterOptions` | `selectVisibleResults` (memoised), `selectRecipeDetail…` |
| `favourites` | `items`, `status` | `favouritesReceived`; thunk `toggleFavourite` | `selectFavouriteIdSet` (memoised `Set`) |
| `planner` | `weekKey`, `weeks{}` | `weekChanged`, `weekReceived`; thunks `setSlot`, `setChecked`, `resolvePlanEntry` | `selectWeek`, `selectWeekLoaded` |
| `customRecipes` | `items`, `status` | `customRecipesReceived`; thunks `saveCustomRecipe`, `deleteCustomRecipe` | `selectCustomRecipe` |
| `sync` | `mode` (starting / cloud / local / failed), `error`, `writeError` | `syncReady`, `syncFailed`, `listenerFailed`, `writeErrorDismissed`; an `isRejected(…)` matcher catches every failed write | `selectSync`, `selectSyncReady` |

---

## 5. Technical decisions

| Decision | Alternatives | Why |
|---|---|---|
| Firebase **Anonymous Auth** + security rules | No auth with a local profile id (the original brief); email/password sign-in | Without auth, the public web config lets anyone read or overwrite everyone's data. Anonymous auth gives each browser a private `uid` with no login screen. Full sign-in is shown in Projects 4–6 |
| Redux Toolkit for recipes, planner, favourites; Context only for the theme | Everything in Context; plain Redux | Redux suits frequently changing shared data, with DevTools and middleware. The theme changes rarely, so Context is enough. RTK removes plain Redux's boilerplate |
| Services through the thunk `extra` argument | Import Axios/Firebase in the slices | Slices stay pure and testable with fakes; swapping the back end touches one file |
| Snapshot as the single source of truth (no local "add favourite" reducer) | Update Redux first, then write | Two tabs can never disagree; Firestore's latency compensation makes the snapshot arrive instantly anyway |
| `useOptimistic` in the planner | Show a spinner; update Redux optimistically by hand | Picking from favourites needs the full recipe (a network fetch) before saving; `useOptimistic` shows the choice at once and rolls back automatically if anything fails |
| localStorage fallback with the same interface | App unusable without Firebase config | A fresh clone works with no setup (good for reviewers); the storage event gives the same two-tab live sync |
| `createBrowserRouter` with real paths, lazy pages | Hash routes (Project 2); one bundle | Clean, shareable URLs (needs a rewrite on the host); each page is a small chunk |
| Client-side paging, "Show 12 more" button | Infinite scroll; page numbers | TheMealDB has no paging. A button is accessible and keeps the footer reachable |
| Debounce 400 ms + abort + `requestId` check | Search on every key | Fewer requests; an older, slower response can never overwrite a newer one |
| Native `<dialog>` with `showModal()` for the picker | A modal library; a hand-made overlay | Focus trap, Esc and focus return are built into the browser; no library (course rule) |
| Two-step delete button | `window.confirm` | Styled, keyboard- and screen-reader-friendly, cancellable, doesn't block the page |
| `node:test` for pure logic; components checked in scripted headless Chrome | Vitest + React Testing Library | Test libraries aren't in the course; reducers and helpers are pure functions that Node can test directly |
| Shopping list: add same-unit amounts, list mixed units side by side | Convert all units; ignore quantities | Free-text measures ("1 cup", "pinch") can't all be converted honestly |
| Firebase config in `VITE_` env variables | Hard-coded in the source | Easy to switch projects; keeps config out of the code. (A web config isn't secret; the rules are the security) |
| One `security-headers.js` for `vite preview` and `render.yaml` (a test keeps them equal) | Headers only on Render | The production build is tested locally under the exact CSP it will get live |
| Colour tokens checked by a test | Checking contrast by hand | Projects 1–2 found contrast bugs late; now `npm test` fails if any pair drops below AA |

### Performance work (each measured)

| Technique | Where | Evidence |
|---|---|---|
| `React.memo` on `RecipeCard` | `features/recipes/RecipeCard.jsx` | Dev render counter: "Show 12 more" renders only the **12 new** cards (not 24); a favourite toggle renders **1** card; switching theme renders **0** card components. `<Profiler>`: grid update actual 0.8 ms vs. base 14.8 ms |
| `useCallback` for the favourite handler | `useFavourites.js`, `ShoppingPage` | Without a stable function, every card's props would change on every render and `memo` would do nothing |
| `useMemo` / `createSelector` | Visible results, favourite id `Set`, merged shopping list, picker filtering | The `Set` and lists are rebuilt only when their inputs change; selectors return the same object, so `useSelector` doesn't trigger re-renders |
| Route-level `lazy` + `Suspense` | `routes/router.jsx` | Pages are 1–9 kB chunks; the first visit loads only its page |
| Firebase as a dynamic import | `services/cloud.js` | The 190 kB (gzip) SDK isn't in the first download |
| Vendor chunk | `vite.config.js` | React/Redux/router (108 kB gzip) cached across deploys |
| Debounced search (`useRef` + `useEffect`) | `DiscoverPage.jsx` | One request after a 400 ms pause instead of one per keystroke |
| Lazy ingredient list | `FilterBar.jsx` | The large list downloads only when that field is focused |
| `srcset`, `loading="lazy"`, `fetchpriority="high"` on the LCP photo | Cards, recipe page | Phones get 12–45 kB images instead of full size |
| Reserved space (skeletons, `aspect-ratio`, `min-height`) | Grids, slots, content area | **CLS 0** on every page |

---

## 6. What we didn't use and why

| Not used | Why |
|---|---|
| TypeScript | Not practised in the course |
| Own backend (Express) | This project shows the front end; Firestore is the backend-as-a-service. Backends are in Projects 4–6 |
| Firebase email/Google sign-in | Not in the course; anonymous auth is the minimum needed for security |
| Next.js / server rendering | Not in the course; a client-rendered SPA is enough for this app |
| Vitest, Jest, React Testing Library | Not in the course; `node:test` covers the logic |
| Tailwind, Bootstrap, UI libraries | styled-components is the course tool; full control over accessibility |
| React Query / Zustand | Redux Toolkit's `createAsyncThunk` covers async state, and it's the course tool |
| Infinite scroll | Accessibility and footer reachability (see §5) |
| A modal library | Native `<dialog>` does focus trapping and Esc itself |
| Firebase Emulator for rule tests | Needs Java + firebase-tools (outside the course); rules are kept small and mirrored by client validation, and are checked by hand (TESTING §12) |
| Express, EJS, Multer, sessions, JWT, bcrypt, MongoDB, Socket.io, Nginx/PM2 | Course topics for server apps; MealMap has no server (Projects 4–6) |

### Course coverage (every course skill that suits a React app, and where it is used)

| Course skill | Where in MealMap |
|---|---|
| React 19, ReactDOM, JSX, Vite | Whole app |
| useState, useEffect, useRef, useMemo, useCallback, React.memo, lazy | Debounced search, filtered lists, memoised cards, lazy routes |
| useContext | `useTheme()` hook over `ThemeContext` |
| useReducer | Ingredient rows in the custom recipe form |
| useActionState, useFormStatus, useOptimistic | Custom recipe form; instant planner updates |
| React Router | `createBrowserRouter`, nested routes, `Outlet`, `useParams`, `Link` |
| Redux Toolkit, react-redux, custom middleware | Recipes / favourites / planner state; dev-only logger |
| styled-components, classnames | All styling with a theme; conditional classes (ticked items, today, active chips) |
| Axios | TheMealDB calls with a timeout |
| Firestore | Favourites, weekly plans, custom recipes, live with `onSnapshot` |
| JS classes, custom error classes | `RecipeApiError` |
| Regular expressions | Quantity parser |
| node:test (suites, hooks, async, negative tests) | `tests/` |
| Environments (dev / prod), env variables | Logger only in dev; `VITE_FIREBASE_…` |
| DSA: hashing, sets, sorting, Big-O | See §7 |
| Redux / Flux one-way flow, middleware pattern, REST | See §2 |
| Prop drilling, lifting state up | See §2 |
| Git, GitHub, Render | See §8 |
---

## 7. DSA in the project

| Feature | File | Algorithm / structure | Time | Space | Why |
|---|---|---|---|---|---|
| Merge shopping list | `lib/shopping.js` | Hashing: `Map` keyed by normalised ingredient name; inner `Map` keyed by unit | O(n) | O(k) | One pass instead of comparing every pair (O(n²)) |
| Combine filters | `lib/filters.js` | Set intersection of recipe ids, smallest list first; a `Map` merges fields | O(n + m) | O(min(n, m)) | TheMealDB filters by one value per request |
| "Is this a favourite?" | `favouritesSlice.js` | `Set` membership (memoised selector) | O(1) per card | O(f) | Every card checks it on every render |
| Order the shopping list | `lib/shopping.js` | Sort by name (`localeCompare`), ticked items last; copies the array | O(n log n) | O(n) | Easy to scan in a shop |
| Read measures | `lib/quantity.js` | Regular expressions (number, range, unit word) + a lookup table of unit aliases | O(L) per measure | O(1) | "1 1/2 cups", "½ tsp", "200g" all become amount + unit |
| Race-free search | `recipesSlice.js` | Request id comparison (last write wins only if it's the latest request) | O(1) | O(1) | Fast typing can't show stale results |

---

## 8. Security, testing and deployment

**Security:**
- Anonymous auth + `firestore.rules` (§3): users can only touch their own data; field and size checks on writes.
- Content Security Policy and headers from `security-headers.js`, served by `vite preview` and Render: scripts only from the site (`script-src 'self'`), no `eval`, no framing (`frame-ancestors 'none'`, `X-Frame-Options: DENY`), `nosniff`, a strict referrer policy. `style-src 'unsafe-inline'` is needed because styled-components injects `<style>` tags at runtime (a static host can't add nonces); scripts stay strict, which is what matters most against XSS. `img-src https:` allows custom recipe photos from any secure host.
- React escapes all text, so recipe names and steps from the API or users can't inject HTML. External links use `rel="noopener noreferrer"`.
- `.env.local` is git-ignored; `.env.example` documents the variables.

**Testing:**
- `npm test`: 131 tests with `node:test` + `node:assert`: suites (`describe`), lifecycle hooks (`beforeEach` gives each test a fresh store and fake API), async tests (thunks), negative tests (timeouts, server errors, corrupted storage, full storage, invalid input, unknown reducer actions), a race-condition test, and a contrast test over every colour pair in both themes.
- Thunks run against **fake services** through `extra`; no network in tests.
- Browser: scripted headless Chrome (DevTools Protocol, outside the repo) for every flow, 4 widths × 7 routes × 2 themes, keyboard walk, CSP violation listener; Lighthouse on the production build. Manual checklist: `TESTING.md`.

**Deployment (Render static site, `render.yaml`):** build `npm ci && npm test && npm run build` (a failing test stops the deploy), publish `dist/`, rewrite `/*` → `/index.html` for the browser router, security headers, a one-year immutable cache for hashed `/assets/*`, Firebase variables set in Render's dashboard (`sync: false`, never in the repo). Rehearsed from a fresh clone before pushing.

---

## 9. Known limitations and scaling

- **LCP 4.3–4.6 s on Discover, the recipe page and Favourites (Lighthouse's simulated slow 4G phone; Performance 83–85 there, 95–97 elsewhere):** the largest element waits on a chain a client-rendered SPA can't skip: HTML → JS → recipe API → photo, and on Favourites the Firebase SDK + sign-in + first snapshot. Already done: eager, high-priority first photos capped at 350px, Firebase started after first paint, preconnects. Next steps: show the card's summary at once when coming from Discover, prefetch the lookup on hover, or server rendering (outside the course).
- **Unit merging is honest, not clever:** "1 cup" and "200 g" stay side by side; "Chicken" and "Chicken breasts" are different names. A unit-conversion table per ingredient would be needed.
- **Anonymous accounts are per browser:** clearing site data or switching browsers starts a new, empty account. Linking to email/Google sign-in (`linkWithCredential`) would keep the data, but that's outside the course.
- **Custom recipe saves wait for the server:** offline, Firestore queues the write, but the form keeps saying "Saving…" until the connection returns.
- **TheMealDB free key:** rate limits and the data's quirks (the country vs. adjective cuisine change) are outside our control; errors are handled, but a paid key or a cached copy would be needed at scale.
- **Scaling:** Firestore handles many users because each reads only their own documents; one week is one document (small, well under the 1 MB limit). With thousands of recipes per user, the custom recipes list would need paging (`limit` + `startAfter`) instead of one listener on the whole collection. Searching across users' recipes would need a search index (e.g. Algolia), since Firestore has no full-text search.
- **No rule tests run automatically** (the Firebase Emulator is outside the course).

---

## 10. Challenges and fixes

| # | Challenge | Cause | Fix |
|---|---|---|---|
| 1 | `npm test` with `node --test tests/` failed with a single "test failed" and no detail | Node's test runner treats positional arguments as files or glob patterns, not folders | Changed the script to the glob `node --test "tests/**/*.test.js"`, which Node 22+ expands itself (works the same on macOS, Linux and Render) |
| 2 | Filtering by cuisine "Indian" returned **zero** recipes, though the cuisine list offered it | Found with a live check through the real store: TheMealDB's `list.php?a=list` returns `{ strArea: "Indian", strCountry: "India" }`, but `filter.php?a=` now only matches the **country** ("India"). Newer records also have only `strCountry` | Options became `{ label, value }`: the label ("Indian") is shown, the value ("India") is sent. `toSummary` falls back to `strCountry`. A test pins the mapping (`tests/options.test.js`). Lesson: test against the live API, not only fakes |
| 3 | The recipe page stayed on "Loading recipe…" for ever, but only in development | `useEffect` dispatched `fetchRecipeById` and aborted it in the cleanup. React 19 StrictMode mounts, cleans up and mounts again: the first request was still "loading" when the second dispatch ran, so the thunk's `condition` (skip if already loading) skipped it; then the abort arrived and reset the status to idle. Nothing was left fetching | Found with a scripted headless-Chrome check. Removed the abort for detail lookups (a finished lookup is cached and reused anyway). Search keeps its abort because it has no `condition`, and the slice ignores stale responses by `requestId`. Lesson: `condition` + abort-on-cleanup don't mix |
| 4 | The planner's recipe picker never appeared when "+ Add" was clicked | The `<dialog>` effect called `showModal()` and its cleanup called `close()`. StrictMode's extra cleanup closed the dialog, the native `close` event ran `onClose`, and the parent set `picker` to `null`, so the picker unmounted at once | Removed the cleanup: unmounting removes the element, which closes it anyway. Lesson: a cleanup that fires DOM events can call back into React state; StrictMode exposes this in development, before users meet it |
| 5 | Recipe photos looked stretched tall in cards (266 × 350 px) and on the detail page | `<img width="350" height="350">` reserves space (good for CLS), but with CSS `width: 100%` and no CSS height, the HTML `height` attribute still fixed the height, overriding `aspect-ratio` | Added `height: auto`: the attributes give the browser the ratio before the image loads, `aspect-ratio` keeps the square. Found in the 4-width screenshot sweep, not in tests |
| 6 | The fresh-clone rehearsal showed the README's six screenshots were **not in the repo** | `.gitignore` had `screenshots/` (meant for test screenshots), which matches a folder of that name **anywhere**, including `docs/screenshots/` | Anchored it to the project root (`/screenshots/`). Lesson from Project 2 confirmed: rehearse from a fresh clone, because the local folder hides what Git leaves out |
| 7 | Live site only: Best practices 93 with a console error, "Loading the script `apis.google.com/js/api.js` violates the Content Security Policy" | `getAuth()` also sets up Google/popup sign-in, which loads a Google script into the page. MealMap only signs in anonymously, and `script-src 'self'` (correctly) blocked it. Locally the error didn't show up because the earlier checks ran without Firebase | `initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })`: same saved session, no popup helper, no script, a slightly smaller chunk. Dropped the now-unused `frame-src`. Best practices 100. Lesson: test the deployed configuration (with real env variables), not only the local one |
| 8 | Every new visitor created **two** anonymous Firebase accounts | Found while reading Lighthouse's request list: `accounts:signUp` was called twice. `onAuthStateChanged` reported "no user" more than once while Firebase restored its saved session, and each report started `signInAnonymously` | `start()` now waits for `auth.authStateReady()`, uses `currentUser` if there is one, otherwise signs in **once**, and keeps a single shared promise. Checked live: a new visitor makes one signUp, a returning visitor none. Lesson: event callbacks can fire more often than you expect; make side effects idempotent |
---

## 11. Likely interview questions

Complexity: 1 recall · 2 explain a choice · 3 how it works + trade-off · 4 deeper mechanics / debugging story · 5 design under constraints / scaling.

### Project and architecture

**Q1. Why did you add anonymous authentication when the brief said no auth?** · *Complexity: 3/5*
Firestore is reached straight from the browser, and the Firebase web config ships in the JavaScript, so anyone can read it. Without auth, the security rules can't tell users apart, so the database must be either closed or open to everyone. Anonymous auth gives each browser a private user id with no login screen, and the rules allow a user to touch only `users/{their uid}`. It was a small, deliberate step outside the course, made to avoid shipping an insecure database.

**Q2. Why Redux Toolkit and Context in the same app?** · *Complexity: 2/5*
They solve different problems. Recipes, favourites and the planner change often and are used across many pages, so they suit Redux: one store, predictable updates, DevTools and middleware. The theme is one value that rarely changes, so a Context is simpler. Using Redux for the theme would add ceremony with no benefit.

**Q3. The recipe API filters by only one thing at a time. How do you combine filters?** · *Complexity: 3/5*
Each filter is one request returning a list of recipe ids. I turn the smaller list into a `Set` and keep the ids of the other list that are in it: a Set intersection, O(n + m), instead of a nested loop at O(n × m). The requests run in parallel with `Promise.all`, and a `Map` merges the fields each list knows (search results have the category, filter results don't).

**Q4. Walk me through what happens when someone hearts a recipe.** · *Complexity: 3/5*
The card calls `toggleFavourite` (a stable `useCallback`), which dispatches a thunk. The thunk gets the cloud service from `extra.getCloud()` and calls `setDoc` on `users/{uid}/favourites/{id}`. I don't update Redux myself. Firestore fires the `onSnapshot` listener immediately for the local write (latency compensation), `favouritesReceived` stores the new list, the memoised `Set` selector rebuilds, and only the card whose `isFavourite` changed re-renders. Other tabs get the same snapshot from the server.

**Q5. What is the thunk "extra argument" and why use it?** · *Complexity: 3/5*
`configureStore`'s thunk middleware can pass an extra value to every thunk. I pass `{ api, getCloud }`. The slices never import Axios or Firebase, so in tests I make a store with a fake API that succeeds, fails, times out or resolves out of order. It's dependency injection, and it keeps the slice files pure, as the project rule requires.

**Q6. What is your folder structure based on?** · *Complexity: 2/5*
By feature (`features/recipes`, `planner`, …), each with its slice and components, plus `lib/` for pure logic, `services/` for anything that talks to the outside world, and `routes/` for pages. Pure logic in `lib/` has no JSX or network calls, so `node:test` can test it directly.

**Q7. Explain prop drilling and lifting state up with an example from MealMap.** · *Complexity: 2/5*
The planner's picker and the 21 slots all need to know which slot is being filled, so that state lives in `PlannerPage`, their common parent (lifted up). The handlers go down two levels, `PlannerPage → DayCard → MealSlot` (prop drilling). At two or three levels that's clear and explicit. When data must reach many distant components (theme, favourites), I use Context or Redux instead.

**Q8. Why a localStorage fallback when the brief says Firestore?** · *Complexity: 3/5*
Firestore is the real back end. But a fresh clone has no Firebase config, and I didn't want the app to break for a reviewer. Both back ends implement the same ten methods (adapter pattern), and the browser's `storage` event gives the same two-tab live sync as `onSnapshot`. It also let me build and test every feature before the Firebase project existed. A banner makes it clear when data is local only.

**Q9. How does your custom logger middleware work?** · *Complexity: 2/5*
A middleware is `store => next => action => {…}`. Mine notes the time, calls `next(action)` to let reducers run, then logs the action type and how long it took. It's only added when `import.meta.env.DEV` is true, so production has no logging. The clock and log function are injected, so a test checks the output exactly.

### React and hooks

**Q10. How is the search debounced?** · *Complexity: 3/5*
The input has local state, so it shows each key instantly. An effect starts a 400 ms `setTimeout` (kept in a `useRef`) and its cleanup clears it, so each keystroke cancels the previous timer and only a pause updates the Redux query. Enter skips the wait. A second effect runs the search when the query's key changes and aborts the previous request in its cleanup.

**Q11. How do you stop an old, slow search response from overwriting a new one?** · *Complexity: 4/5*
Two layers. The effect's cleanup calls `abort()` on the previous thunk, which cancels the Axios request. Even if a response still arrives, the `pending` reducer stores `action.meta.requestId`, and `fulfilled`/`rejected` ignore any action whose id isn't the current one. A test controls two fake responses, resolves the older one last, and checks that the newer results stay.

**Q12. Where do you use `React.memo`, and how do you know it works?** · *Complexity: 3/5*
On `RecipeCard`. It only helps if props keep their identity, so the favourite handler comes from `useCallback`, `isFavourite` is a boolean from a memoised `Set`, and `recipe` objects come from memoised selectors. I measured with a development-only render counter and `<Profiler>`: "Show 12 more" renders only the 12 new cards, a favourite toggle renders one card, and the Profiler shows 0.8 ms actual vs. 14.8 ms base for that update.

**Q13. When would `useMemo` be a waste?** · *Complexity: 3/5*
When the calculation is cheap or its inputs change every render; then you pay for comparing dependencies and keeping the cached value for nothing. I used it where the work is real (merging the shopping list, building the favourites `Set`) or where a stable reference matters for `memo` or `useSelector`.

**Q14. Why `useReducer` for the ingredient rows?** · *Complexity: 2/5*
Adding, removing, editing and resetting rows are related changes to one list. A reducer puts them in one pure function with named actions, which I test directly (for example, removing the last row leaves one empty row with a new id). Several `useState` calls would scatter that logic through the component.

**Q15. How does `useActionState` work in your form?** · *Complexity: 3/5*
I pass it an async action and an initial state. The form's `action` prop gets the returned `formAction`. On submit, React calls my action with the previous state and the `FormData`; whatever I return becomes the new state. I return validation errors and the submitted values, or save and navigate. No `onSubmit`, no `preventDefault`, and the pending state is tracked for me.

**Q16. React resets a form after its action. How did you keep the user's input when validation fails?** · *Complexity: 4/5*
Uncontrolled inputs use `defaultValue={state.values.name}`, and the action returns the submitted values in its state. When React resets the form after the action, each input goes back to its default value, which is now what the user typed. The ingredient rows are controlled by `useReducer`, so the reset doesn't touch them.

**Q17. What does `useFormStatus` give you, and what's the catch?** · *Complexity: 2/5*
It reports whether the parent `<form>` is submitting, so the submit button can say "Saving…" and disable itself without props. The catch: it must be called in a component rendered **inside** the form, which is why `SubmitButton` is its own component.

**Q18. Explain your use of `useOptimistic`.** · *Complexity: 4/5*
In the planner, choosing a favourite needs the full recipe (for its ingredients), which may mean a network fetch, then a Firestore write. `useOptimistic(week.slots, applySlotChange)` returns slots that include a pending change while an Action runs. In `startTransition` I call `addOptimistic` with the summary (shown dimmed, "Saving…"), await the fetch and the write, and when the transition ends React drops the optimistic copy and shows the real state from the store. If anything failed, the slot just reverts, and the sync banner says why.

**Q19. Why `startTransition` there, when it isn't a form?** · *Complexity: 3/5*
`useOptimistic` updates must happen inside an Action, either a form action or a transition. The planner's buttons aren't forms, so I wrap the async work in `startTransition`, which marks it as an Action.

**Q20. How are pages lazy-loaded?** · *Complexity: 2/5*
`React.lazy(() => import('./PlannerPage.jsx'))` for each route, with one `Suspense` around the `Outlet` in the layout. Vite makes each page its own chunk (1–9 kB). The fallback reserves the page's space, so nothing shifts while it loads.

**Q21. Why does StrictMode run effects twice, and what did it catch here?** · *Complexity: 4/5*
In development, React mounts, unmounts and mounts again to expose effects without proper cleanup. It caught two real bugs (§10 #3, #4): an abort in a cleanup combined with a thunk `condition` left the recipe page loading for ever, and a `dialog.close()` in a cleanup fired the `close` event, which unmounted the picker straight away. It also checks that every Firestore listener unsubscribes.

**Q22. How do you prevent duplicate Firestore listeners?** · *Complexity: 3/5*
Listeners start in one hook (`useCloudSync`) in the root layout, not on each page. Each effect collects its unsubscribe functions and calls them in its cleanup; a `cancelled` flag covers the case where the cleanup runs before the async start-up finishes. The week listener is swapped when `weekKey` changes.

**Q23. Why does the theme hook throw outside its provider?** · *Complexity: 1/5*
`useTheme()` wraps `useContext(ThemeContext)`. If a component is rendered outside `ThemeModeProvider`, the value is `null`; throwing a clear error is better than failing later with "cannot read toggleMode of null".

### Routing

**Q24. Why `createBrowserRouter`, and what does it need from the host?** · *Complexity: 2/5*
Real paths (`/recipes/52772`) are shareable and readable. But a static host only has `index.html`, so refreshing a deep link would 404. Render gets a rewrite rule `/*` → `/index.html`; the router then reads the path in the browser.

**Q25. How do `/recipes/new` and `/recipes/:id` not clash?** · *Complexity: 2/5*
React Router ranks routes by specificity: a static segment (`new`) beats a dynamic one (`:id`), whatever the order. Custom recipe ids also start with `custom-`, so the detail page knows to read them from Firestore instead of TheMealDB.

**Q26. What does your error boundary route handle?** · *Complexity: 2/5*
`errorElement` on the root route catches render errors and failed lazy-chunk downloads, for example after a deploy has replaced the old file names. It offers a reload, which fetches the new files.

### Data, Firestore and the API

**Q27. Why store ingredients inside each planner slot?** · *Complexity: 3/5*
The shopping list needs the ingredients of up to 21 meals. Storing a small copy in the slot means one document read builds the list: instant, offline-friendly, with no 21 API calls. The cost is duplication: if TheMealDB changed a recipe, old plans keep the old ingredients, which is acceptable for a week's plan.

**Q28. What do your Firestore rules check besides ownership?** · *Complexity: 3/5*
Allowed field names only (`keys().hasOnly`), the document id must equal the `id` field, string lengths are capped, a week has at most 21 slots and 500 ticks, and custom recipe ids must match `^custom-…`. The client validation uses the same limits, so users get friendly messages first; the rules are the real gate.

**Q29. Is the Firebase API key a secret?** · *Complexity: 2/5*
No. A web config is shipped to every browser and only identifies the project. Security comes from Auth plus rules. I still keep it in `VITE_` env variables, so the same code can point at a different project and the values aren't hard-coded.

**Q30. How does the app behave offline?** · *Complexity: 3/5*
A banner appears (online/offline events). Firestore's persistent cache serves saved data, local writes show at once and are queued, and they sync when you reconnect. Recipe searches fail with a clear "offline" message and Retry, because `RecipeApiError` maps Axios network errors to `offline`.

**Q31. How do you handle TheMealDB failing?** · *Complexity: 3/5*
Every request has a 10 s timeout. Errors become a `RecipeApiError` with a kind; the UI shows loading skeletons, an empty state, or an error with Retry. A lookup that returns `{ meals: null }` becomes `not-found`, which shows "Recipe not found" instead of an error.

**Q32. Tell me about a time an external API surprised you.** · *Complexity: 4/5*
The cuisine filter "Indian" returned zero recipes, though the cuisine list offered it. A live check through the real store showed that `list.php?a=list` returns `{ strArea: "Indian", strCountry: "India" }` while `filter.php?a=` now matches only the country. I changed options to `{ label, value }`, showing "Indian" but sending "India", added a fallback to `strCountry` in the recipe summary, and pinned it with a test. Lesson: fakes test my logic, not the API's behaviour.

### Algorithms

**Q33. How does the shopping list merge work, and what's its complexity?** · *Complexity: 3/5*
One pass over every ingredient line of every planned meal: normalise the name (lower case, single spaces), look it up in a `Map`, and add the amount into an inner `Map` keyed by unit. O(n) instead of comparing every pair (O(n²)). Then a sort, O(n log n): unticked first, then A–Z.

**Q34. How do you parse "1 1/2 cups" or "½ tsp"?** · *Complexity: 3/5*
Regular expressions. First, Unicode fractions are expanded ("1½" → "1 1/2"). A range pattern ("2-3") is left as text. A number pattern accepts mixed numbers, fractions and decimals; the first word after it is the unit, normalised through an alias table ("tablespoons" → "tbsp"). Unknown words like "large" are kept as their own unit, so "2 large" + "1 large" still adds up.

**Q35. Why not convert between units?** · *Complexity: 3/5*
Volume to weight depends on the food (a cup of flour vs. a cup of sugar), and many measures aren't units at all ("pinch", "to taste"). Adding only identical units and listing the rest side by side is honest; a conversion table per ingredient would be the next step.

**Q36. Why a `Set` for favourites?** · *Complexity: 2/5*
Every card asks "is this a favourite?" on every render. `Set.has` is O(1); searching an array is O(f). The `Set` is built in a memoised selector, so it's rebuilt only when the favourites change, and the same object is returned otherwise.

### Testing and quality

**Q37. How do you test React code without React Testing Library?** · *Complexity: 3/5*
I keep logic out of components: slices, selectors, thunks, merging, parsing, validation and dates live in plain `.js` files, tested with `node:test`. Thunks run in a real store with fake services. Components are checked in scripted headless Chrome: flows, 4 widths × 2 themes, keyboard, CSP. The trade-off is no automated component tests; the logic that can break quietly is covered.

**Q38. Give examples of lifecycle hooks and negative tests in your suite.** · *Complexity: 2/5*
`beforeEach` builds a fresh store and fake API, so tests never share state. Negative tests: a 500 becomes a `server` error, a timeout becomes `timeout`, corrupted localStorage starts fresh, a full storage rejects the write, invalid form input reports every error, an unknown reducer action throws.

**Q39. How do you make sure colours stay accessible?** · *Complexity: 2/5*
The colour tokens are plain JS, and a test computes the WCAG contrast of every text colour against every background it sits on, in both themes (4.5:1), plus borders and the focus ring (3:1). A colour change that breaks AA fails `npm test`.

**Q40. What did Lighthouse find, and how did you fix it?** · *Complexity: 4/5*
CLS 0.19: the footer jumped while lazy pages and data loaded, and the "local mode" banner appeared after start-up and pushed the page down. Fixes: a content area with `min-height: 100vh`, and showing the banner from the first render when Firebase isn't configured. It also flagged an `aria-label` on a plain `div` (made it a `role="group"`), a skipped heading level (added a hidden "Results" `h2`), and a missing `robots.txt`. Images got `srcset`, and the detail photo `fetchpriority="high"`. Result: CLS 0. On the live site it then found two more problems (§10 #7, #8): a console error from Firebase's Google sign-in helper blocked by the CSP (Best practices 93 → 100), and phones downloading 700px photos for 380px cards. Live result: Accessibility / Best practices / SEO 100 everywhere, Performance 83–97.

**Q41. What is your Content Security Policy, and why `'unsafe-inline'` for styles?** · *Complexity: 4/5*
Scripts only from the site, no eval, no framing; connections only to TheMealDB and `*.googleapis.com`. styled-components injects `<style>` tags at runtime, and a static host can't add per-request nonces, so `style-src` allows inline styles. Script injection is the real XSS danger, and `script-src 'self'` stays strict. The same headers are served by `vite preview` and Render (from one file, kept equal by a test), and I ran every flow under it with a violation listener: none.

### Design under constraints and scaling

**Q42. How would you let a user keep their data across devices?** · *Complexity: 5/5*
Anonymous users can be upgraded: sign in with email or Google and call `linkWithCredential`, which keeps the same `uid`, so `users/{uid}/…` and the rules don't change. A second device signs in with that account and gets the same data via the existing listeners. Edge cases: the account already exists on another anonymous user (merge their weeks and favourites by key, newest wins), and offline writes made before linking. It's outside this project's course scope; Projects 4–6 cover real auth.

**Q43. If a user had 10,000 custom recipes, what would break, and how would you fix it?** · *Complexity: 5/5*
One `onSnapshot` on the whole collection would download everything and keep it all in Redux. I'd page with `orderBy('createdAt').limit(50)` and `startAfter(lastDoc)`, listen only to the visible page, and move search to an index (Firestore has no full-text search; Algolia or a Typesense extension would be used). The picker would search instead of listing everything. Planner slots already store copies, so the planner and shopping list wouldn't change.

**Q44. How would you speed up the recipe page's LCP?** · *Complexity: 4/5*
The photo URL is known only after the lookup request: HTML → JS → API → image. Options: reuse the summary already in the store when coming from Discover (show name and photo at once); prefetch the lookup on card hover or focus; or server-render the page (Next.js, outside the course). The first two need no new tools.

**Q45. Two tabs edit the same week at the same time. What happens?** · *Complexity: 4/5*
Each write is `setDoc` with `merge: true` on one nested key (`slots.mon-dinner` or `checked.garlic`), so different slots never overwrite each other. If both tabs change the same slot, the last write wins and both listeners show the final value within a moment. For stronger guarantees (e.g. "only if still empty") I'd use a Firestore transaction.

**Q46. Why is TheMealDB data not stored in Firestore?** · *Complexity: 3/5*
It's public, already served by an API, and changes rarely. Copying it would cost storage, writes and sync logic for nothing. Only what belongs to the user (favourites, plans, ticks, own recipes) goes to Firestore, as small copies where the app needs offline-friendly reads.

**Q47. What would you do differently with no course restrictions?** · *Complexity: 3/5*
RTK Query for API caching (instead of hand-written `condition` caching), Vitest + Testing Library for component tests, the Firebase Emulator in CI for rule tests, and TypeScript for the recipe shapes. The structure would stay the same, because the boundaries (pure logic, services, slices) are what make those swaps easy.

**Q49. What did you find only after deploying, and why didn't local testing catch it?** · *Complexity: 4/5*
Two things, both about Firebase (§10 #7, #8). The Google sign-in helper script was blocked by the CSP, and new visitors were signed up twice. Local checks had run mostly without Firebase configured, so neither path ran. I fixed both by initialising Auth with only what anonymous sign-in needs and by making sign-in idempotent (`authStateReady()` + one promise), then re-checked the live site's requests. Now the local preview is tested with the real env variables too.

**Q48. What was the hardest bug?** · *Complexity: 4/5*
The recipe page that stayed on "Loading…" only in development (§10 #3). The effect dispatched a lookup and aborted it in its cleanup; StrictMode's second mount dispatched again while the first was still "loading", so the thunk's `condition` skipped it; then the abort reset the status to idle and nothing was fetching. I found it with a scripted headless-browser check. The fix was not to abort lookups (they're cached anyway), and the lesson was that `condition` and abort-on-cleanup don't mix.
