# Interview Guide: MealMap (Portfolio Project 3)

> The code shows **what** exists. This guide records **why**, what was left out, and the trade-offs, so every decision can be explained in an interview.
> Written **alongside** the code. Each section grows phase by phase.

**Progress:** Phase 0 (planning) ✅

> **Adapted for a front-end app with a backend-as-a-service.** MealMap has no server of its own. §3 covers the **Firestore data design** (collections, document shapes, security rules); §4 covers the **external APIs** (TheMealDB endpoints, Firebase Auth/Firestore calls) and the app's own Redux API (slices, thunks, selectors).

---

## 1. Overview

**What it does:** search recipes from TheMealDB, open a recipe's ingredients, steps and video, save favourites, plan a week of breakfasts, lunches and dinners, and get an automatic shopping list with duplicate ingredients merged. Favourites and plans live in Firestore and update live in every open tab.

**Who it's for:** anyone who plans meals for the week; for recruiters, a React app that goes well beyond tutorials (Redux Toolkit, routing, React 19 features, real-time cloud data, performance work).

**Main user flows:** *(added as they're built)*

---

## 2. Architecture

*(Diagram, folder structure and where each pattern lives: Redux one-way data flow, middleware, Context, lazy routes. Phase 1 onward.)*

---

## 3. Data design (Firestore)

Planned (Phase 4):
- `users/{uid}/favourites/{recipeId}`: a small copy of the recipe (id, name, thumbnail, category, area), so the Favourites page needs no API calls
- `users/{uid}/weeks/{mondayDate}`: `{ slots: { "mon-breakfast": recipeRef, … }, checked: { "chicken breast": true, … } }`
- `users/{uid}/customRecipes/{custom-…}`: recipes made with the form
- **Security rules:** `request.auth.uid == uid` for every path, plus field and size checks

---

## 4. External APIs and module reference

**TheMealDB** (free key `1`): `search.php?s=`, `filter.php?c= | a= | i=`, `lookup.php?i=`, `list.php?c=list | a=list | i=list`. Details, examples and failure handling from Phase 2.

---

## 5. Technical decisions

| Decision | Alternatives | Why |
|---|---|---|
| Firebase **Anonymous Auth** + security rules | No auth with a local profile id (the original brief); email/password sign-in | Without auth, the public web config lets anyone read or overwrite everyone's data. Anonymous auth gives each browser a private `uid` with no login screen. Full sign-in is shown in Projects 4–6 |
| Redux Toolkit for recipes, planner, favourites; Context only for the theme | Everything in Context; plain Redux | Redux suits frequently changing shared data, with DevTools and middleware. The theme changes rarely, so Context is enough. RTK removes plain Redux's boilerplate |
| `createBrowserRouter` with real paths | Hash routes (Project 2) | Clean, shareable URLs; needs a rewrite to `index.html` on the host |
| Client-side paging, "Show 12 more" button | Infinite scroll; page numbers | TheMealDB has no paging. A button is accessible and keeps the footer reachable |
| `node:test` for pure logic; components checked in the browser | Vitest + React Testing Library | Test libraries aren't in the course; reducers and helpers are pure functions that Node can test directly |
| Shopping list: add same-unit amounts, list mixed units side by side | Convert all units; ignore quantities | Free-text measures ("1 cup", "pinch") can't all be converted honestly |
| Firebase config in `VITE_` env variables | Hard-coded in the source | Easy to switch projects; keeps config out of the code. (A web config isn't secret; the rules are the security) |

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

---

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

## 7. DSA in the project

| Feature | File | Algorithm / structure | Time | Space | Why |
|---|---|---|---|---|---|
| Merge shopping list | *(Phase 5)* | Hashing: `Map` keyed by normalised ingredient name | O(n) | O(k) | One pass instead of comparing every pair (O(n²)) |
| Combine filters | *(Phase 2)* | Set intersection of recipe ids | O(n + m) | O(min(n, m)) | TheMealDB filters by one value per request |
| "Is this a favourite?" | *(Phase 4)* | `Set` membership | O(1) per card | O(f) | Every card checks it on every render |
| Order the shopping list | *(Phase 5)* | Sort by name (`localeCompare`), checked items last | O(n log n) | O(n) | Easy to scan in a shop |

---

## 8. Security, testing and deployment

*(Phase 4 onward: auth and rules. Phase 7: test results. Phase 8: Render deployment.)*

---

## 9. Known limitations and scaling

*(Grows as the app is built.)*

---

## 10. Challenges and fixes

| # | Challenge | Cause | Fix |
|---|---|---|---|
| 1 | `npm test` with `node --test tests/` failed with a single "test failed" and no detail | Node's test runner treats positional arguments as files or glob patterns, not folders | Changed the script to the glob `node --test "tests/**/*.test.js"`, which Node 22+ expands itself (works the same on macOS, Linux and Render) |
| 2 | Filtering by cuisine "Indian" returned **zero** recipes, though the cuisine list offered it | Found with a live check through the real store: TheMealDB's `list.php?a=list` returns `{ strArea: "Indian", strCountry: "India" }`, but `filter.php?a=` now only matches the **country** ("India"). Newer records also have only `strCountry` | Options became `{ label, value }`: the label ("Indian") is shown, the value ("India") is sent. `toSummary` falls back to `strCountry`. A test pins the mapping (`tests/options.test.js`). Lesson: test against the live API, not only fakes |
| 3 | The recipe page stayed on "Loading recipe…" for ever, but only in development | `useEffect` dispatched `fetchRecipeById` and aborted it in the cleanup. React 19 StrictMode mounts, cleans up and mounts again: the first request was still "loading" when the second dispatch ran, so the thunk's `condition` (skip if already loading) skipped it; then the abort arrived and reset the status to idle. Nothing was left fetching | Found with a scripted headless-Chrome check. Removed the abort for detail lookups (a finished lookup is cached and reused anyway). Search keeps its abort because it has no `condition`, and the slice ignores stale responses by `requestId`. Lesson: `condition` + abort-on-cleanup don't mix |
| 4 | The planner's recipe picker never appeared when "+ Add" was clicked | The `<dialog>` effect called `showModal()` and its cleanup called `close()`. StrictMode's extra cleanup closed the dialog, the native `close` event ran `onClose`, and the parent set `picker` to `null`, so the picker unmounted at once | Removed the cleanup: unmounting removes the element, which closes it anyway. Lesson: a cleanup that fires DOM events can call back into React state; StrictMode exposes this in development, before users meet it |
| 5 | Recipe photos looked stretched tall in cards (266 × 350 px) and on the detail page | `<img width="350" height="350">` reserves space (good for CLS), but with CSS `width: 100%` and no CSS height, the HTML `height` attribute still fixed the height, overriding `aspect-ratio` | Added `height: auto`: the attributes give the browser the ratio before the image loads, `aspect-ratio` keeps the square. Found in the 4-width screenshot sweep, not in tests |

---

## 11. Likely interview questions

Complexity: 1 recall · 2 explain a choice · 3 how it works + trade-off · 4 deeper mechanics / debugging story · 5 design under constraints / scaling.

**Q1. Why did you add anonymous authentication when the brief said no auth?** · *Complexity: 3/5*
Firestore is reached straight from the browser, and the Firebase web config ships in the JavaScript, so anyone can read it. Without auth, the security rules can't tell users apart, so the database must be either closed or open to everyone. Anonymous auth gives each browser a private user id with no login screen, and the rules allow a user to touch only `users/{their uid}`. It was a small, deliberate step outside the course, made to avoid shipping an insecure database.

**Q2. Why Redux Toolkit and Context in the same app?** · *Complexity: 2/5*
They solve different problems. Recipes, favourites and the planner change often and are used across many pages, so they suit Redux: one store, predictable updates, DevTools and middleware. The theme is one value that rarely changes, so a Context is simpler. Using Redux for the theme would add ceremony with no benefit.

**Q3. The recipe API filters by only one thing at a time. How do you combine filters?** · *Complexity: 3/5*
Each filter is one request returning a list of recipe ids. I turn the smaller list into a `Set` and keep the ids of the other list that are in it: a Set intersection, O(n + m), instead of a nested loop at O(n × m). The requests run in parallel with `Promise.all`.
