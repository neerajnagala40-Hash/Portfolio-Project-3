# MealMap

**A recipe search, weekly meal planner and shopping list built with React 19, Redux Toolkit and real-time Firestore.**

Find recipes by name, category, cuisine or main ingredient, plan a week of breakfasts, lunches and dinners, and get a shopping list that merges duplicate ingredients automatically. Favourites, plans and ticked items sync live across every open tab.

**Live demo:** [mealmap-m9pk.onrender.com](https://mealmap-m9pk.onrender.com) · Nothing to sign up for: your browser gets its own private space automatically. (Free hosting may take ~30 seconds to wake up on the first visit.)

![MealMap Discover page with search, category, cuisine and ingredient filters and a grid of recipe cards](docs/screenshots/discover.png)

## Features

- **Discover:** search as you type (debounced), filter by category, cuisine and main ingredient together, and load 12 more at a time
- **Recipe detail** (`/recipes/:id`): ingredients with amounts, numbered method, video link, save to favourites, add to any day and meal
- **Favourites:** saved in Firestore and **updated live** in every tab and device
- **Weekly planner:** 7 days × breakfast / lunch / dinner, with previous/next weeks; choices appear **instantly** (React 19 `useOptimistic`) while they save
- **Shopping list:** built from the week's plan; duplicate ingredients merged with a hash map, same-unit amounts added ("200 g + 300 g → 500 g"), ticks synced live
- **Create your own recipe:** a React 19 form (`useActionState`, `useFormStatus`) with validation, dynamic ingredient rows (`useReducer`) and focus on the first error
- **Light and dark themes** (Context API), following the system setting and remembered
- **Private by default:** each browser gets an anonymous Firebase account, and security rules keep everyone's data separate. There's no sign-up screen
- **Resilient:** request timeouts, loading skeletons, empty and error states with Retry, an offline banner and queued offline writes
- **Accessible:** keyboard-only use, visible focus, a native focus-trapping dialog, screen-reader announcements, WCAG AA contrast in both themes (checked by a test)

| Weekly planner | Recipe (dark theme) |
|---|---|
| ![Planner with seven day cards, planned meals with photos and today highlighted](docs/screenshots/planner.png) | ![Recipe page in dark theme with photo, save button, add-to-plan form and ingredients](docs/screenshots/recipe-dark.png) |

| Shopping list (dark) | Form validation | Phone |
|---|---|---|
| ![Merged shopping list with quantities and the recipes each item is for](docs/screenshots/shopping-dark.png) | ![Create recipe form showing error messages under the invalid fields](docs/screenshots/form-validation.png) | ![Planner on a phone-sized screen](docs/screenshots/mobile-planner.png) |

## Tech stack

| | |
|---|---|
| **UI** | React 19, JSX, React Router 7 (`createBrowserRouter`, nested routes, `Outlet`, lazy pages), styled-components with light/dark theme tokens, classnames |
| **State** | Redux Toolkit (`createSlice`, `createAsyncThunk`, `createSelector`), react-redux, a custom logger middleware; Context API for the theme |
| **React 19** | `useActionState`, `useFormStatus`, `useOptimistic`, plus `useReducer`, `useMemo`, `useCallback`, `React.memo`, `lazy` |
| **Data** | [TheMealDB](https://www.themealdb.com/api.php) via Axios (timeouts, cancellation); Firebase **Firestore** with `onSnapshot` live listeners and an offline cache; Firebase **Anonymous Auth** + security rules |
| **Build** | Vite: route-level code splitting, Firebase loaded on demand |
| **Tests** | Node's built-in test runner (`node:test`, `node:assert`): **131 tests**, no test library |
| **Hosting** | Render static site with a Content Security Policy and security headers |

## Engineering highlights

- **Measured performance:** "Show 12 more" re-renders only the 12 new cards, a favourite toggle re-renders one card, and a theme switch re-renders none (React Profiler plus a dev-only render counter). Lighthouse on the live site (mobile): Accessibility, Best practices and SEO **100** on every page, Performance **83–97**, **CLS 0**.
- **Testable Redux:** thunks get their services (API, cloud) through the thunk's `extra` argument, so tests run them against fakes that succeed, fail, time out or answer out of order.
- **Race-free search:** debounced input, aborted stale requests, and a request-id check, so an older response can never overwrite a newer one.
- **DSA where it matters:** hash map merge of the shopping list (O(n)), Set intersection to combine one-value-per-request API filters (O(n + m)), O(1) favourite lookups, and regex parsing of free-text measures ("1 1/2 cups", "½ tsp", "200g").
- **Adapter pattern:** Firestore and a localStorage fallback share one interface, so a fresh clone runs fully with no setup, including two-tab live sync.
- **Security:** per-user Firestore rules with field and size checks; strict `script-src 'self'` CSP, tested locally under the same headers as production.

Design decisions, trade-offs and a 48-question interview prep are in [INTERVIEW_GUIDE.md](INTERVIEW_GUIDE.md). The manual test checklist is in [TESTING.md](TESTING.md).

## Run it locally

Requires Node 20.19+ (or 22.12+).

```bash
git clone https://github.com/neerajnagala40-Hash/Portfolio-Project-3.git
cd Portfolio-Project-3
npm install
npm run dev        # http://localhost:5173
npm test           # 131 tests
npm run build && npm run preview   # production build with the live security headers
```

It works straight away, saving data in your browser. To sync with Firestore:

1. Create a Firebase project, enable **Authentication → Anonymous**, and create a **Firestore** database.
2. Register a web app and copy its config into `.env.local` (see `.env.example`).
3. Paste `firestore.rules` into **Firestore → Rules** and publish.

## Project structure

```
src/
  app/          store factory, store, logger middleware
  context/      theme context + useTheme hook
  routes/       router (lazy pages) and one file per page
  features/     recipes · favourites · planner · custom · sync (slice + components each)
  services/     Axios API, Firestore and localStorage back ends behind one adapter
  lib/          pure logic: filters, paging, shopping merge, quantity parser, dates, validation, errors
  theme/        colour tokens, global styles
tests/          node:test suites
firestore.rules · render.yaml · security-headers.js
```

## License

[MIT](LICENSE)
