# MealMap: Progress

**Current status:** Phase 0 (planning) ✅ done. **Next up: Phase 1 (Vite + React setup, router, layout, theme).** Nothing is coded yet; there is no git repo yet (created in Phase 1). Nothing is pushed until the owner's final review.

---

## Phase checklist

| Phase | What | Status | Date |
|---|---|---|---|
| 0 | Planning: course check, decisions, spec, CLAUDE, PROGRESS, guide skeleton | ✅ Done | 2026-12-19 |
| 1 | Vite + React 19 setup, git, router (nested routes, lazy pages, Not found), layout, ThemeContext + styled-components theme, `node:test` | ⬜ Next | |
| 2 | Redux store + logger middleware, recipes slice (createAsyncThunk + Axios + TheMealDB), filter combining + paging logic, tests | ⬜ | |
| 3 | Discover (debounced search, filters, paging, states) + recipe detail `/recipes/:id` | ⬜ | |
| 4 | Firebase anonymous auth + Firestore favourites and planner (onSnapshot), security rules, two-tab sync. **Owner needed: create Firebase project** | ⬜ | |
| 5 | Shopping list (Map merge) + useOptimistic planner + custom recipe form (useActionState + useFormStatus) | ⬜ | |
| 6 | Performance pass (memo, useCallback, useMemo, lazy, Profiler, bundle size) | ⬜ | |
| 7 | Quality pass + `TESTING.md` | ⬜ | |
| 8 | README + `render.yaml` + guide finished + fresh clone → owner review → push → Render → `v1-live` | ⬜ | |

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
| No stops | Build Phases 1–8 without stopping; Firebase code is written against env variables and the app runs without them (cloud features show a "not connected" banner), so the Firebase project is created at the final review | Owner + Claude, 2026-12-19 |

---

## Facts checked during planning (2026-12-19)
- Every tool in the brief appears in the course PDF (React 18/19, Vite, hooks, React 19 features, React Router, Redux Toolkit + middleware, styled-components, classnames, Axios, Firestore). Firebase Auth does not (hence the owner-approved exception).
- TheMealDB free key `1` works: `search.php?s=`, `filter.php?i=` / `?c=` / `?a=`, `lookup.php?i=`. Filters take one value per request and return only id, name and thumbnail; there's no paging.
- Local Node is v24 (Vite needs 20.19+ or 22.12+).

---

## How to resume

1. Open a terminal (or Cursor) in this folder:
   ```bash
   cd ~/Downloads/"Portfolio Projects"/"Portfolio Project 3"
   claude
   ```
2. Say: **"Read PROGRESS.md and start Phase 1. Complete all phases as agreed."**

---

## Session log

### 2026-12-19: Phase 0 (planning), started from the Project 2 folder
- Owner pasted the Project 3 brief (kept word for word in PROJECT_SPEC Part A).
- Checked the brief against the course PDF and the Interview Guide checklist; checked TheMealDB's API.
- Proposed 9 phases (0–8) and listed how Project 3 differs from Projects 1–2.
- Owner decided: anonymous auth (option (a)), the Project 2 push policy, full autonomy, and delegated the rest. Decisions written into PROJECT_SPEC Part B, CLAUDE.md and this file; INTERVIEW_GUIDE.md skeleton created with the planning decisions.
