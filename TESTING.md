# MealMap: Testing checklist

How to check MealMap by hand in the browser before it is pushed and deployed. Each item says what to do and what should happen. Tick them off as you go.

**Setup:** `npm install`, then `npm run dev` (development) or `npm run build && npm run preview` (the production build with the same security headers as Render). Open http://localhost:5173 (dev) or http://localhost:4173 (preview).

> **Without Firebase** (no `.env.local`), a yellow banner says data is saved in this browser only, and everything still works. **With Firebase** (after `.env.local` is filled in, see README), there is no banner and data syncs across browsers and devices.

---

## 1. Automated tests
- [ ] **1.1** `npm test` → all tests pass (131 at the time of writing): logic, slices and thunks against fake services, validation, dates, shopping merge, contrast of every colour pair, security headers.

## 2. Discover
- [ ] **2.1** The page opens with 12 recipe cards and "Showing 12 of 25 recipes". Grey placeholders appear first; the page doesn't jump when the photos arrive.
- [ ] **2.2** Type `chicken` in Search: results update about half a second after you stop typing (not on every key). Press Enter: it searches immediately.
- [ ] **2.3** Pick Category **Chicken** and Cuisine **Indian**: only recipes that match both remain. Chips show the active filters; ✕ on a chip removes just that one; **Clear all** removes everything and empties the search box.
- [ ] **2.4** Click into **Main ingredient**: suggestions appear after a moment (downloaded only now). Choose `Garlic`: results narrow.
- [ ] **2.5** Search for `zzzz`: "No recipes match" with a hint.
- [ ] **2.6** **Show 12 more** adds cards; the button disappears when everything is shown.
- [ ] **2.7** Open a recipe, then press the browser's Back button: the same results and number of cards are still there, with no reload.
- [ ] **2.8** Turn off Wi-Fi and change a filter: "Recipes could not be loaded" with **Try again**. Turn Wi-Fi on and click Try again: results load.

## 3. Recipe detail
- [ ] **3.1** Open any recipe: photo, category · cuisine, ingredients with amounts, numbered method. The tab title is the recipe's name.
- [ ] **3.2** **Watch the video ↗** opens YouTube in a new tab.
- [ ] **3.3** **Save** turns into **Saved** (filled heart); click again to remove.
- [ ] **3.4** **Add to plan**: choose a day and meal, then click Add. "Added to … ." appears. If the slot is taken, the button says "Replace …".
- [ ] **3.5** Go to `/recipes/1`: "Recipe not found". Go to `/anything`: "Page not found".
- [ ] **3.6** Refresh the page on `/recipes/52772`: it still loads (on Render this needs the rewrite rule).

## 4. Favourites (live sync)
- [ ] **4.1** Open MealMap in **two tabs**. In tab 1, heart two recipes on Discover. In tab 2, open Favourites: both appear without a reload, newest first.
- [ ] **4.2** Un-heart one in tab 2: tab 1's card updates at once.
- [ ] **4.3** With no favourites: "No favourites yet" with a link to Discover.

## 5. Weekly planner (optimistic UI)
- [ ] **5.1** Seven day cards (Monday–Sunday) with dates; today has an orange border and "Today".
- [ ] **5.2** Click **+ Add** on a slot: a dialog lists your recipes and favourites, with focus in the Filter box. Type to filter. Choose one: the slot fills **immediately** (dimmed, "Saving…"), then turns solid.
- [ ] **5.3** Press **Esc** in the dialog: it closes and focus returns to the + Add button.
- [ ] **5.4** ✕ removes a meal. **Previous / Next / This week** change the week; each week keeps its own plan.
- [ ] **5.5** Two tabs on the Planner: a change in one appears in the other.

## 6. Shopping list
- [ ] **6.1** Plan two recipes that share an ingredient (e.g. two with garlic): it appears **once**, amounts with the same unit added ("4 cloves"), different units side by side ("2 cloves + 1 tbsp"), with "for Recipe A, Recipe B".
- [ ] **6.2** Tick an item: it is struck through, moves to the bottom, and the count updates. It stays ticked after a reload and in another tab. **Untick all** clears them.
- [ ] **6.3** A week with no plans: "Nothing to buy yet" with a link to the planner.

## 7. Create your own recipe (React 19 form)
- [ ] **7.1** Click **Save recipe** with everything empty: messages under Name, Ingredients and Method; focus jumps to Name.
- [ ] **7.2** Fill in the name only and save again: the name you typed is still there (not wiped).
- [ ] **7.3** **+ Add ingredient** adds rows; ✕ removes one (the last row empties instead of disappearing).
- [ ] **7.4** Fill everything in and save: the button says "Saving…", then the new recipe's page opens with "Your recipe".
- [ ] **7.5** The new recipe appears in the planner's dialog under "Your recipes". **Delete recipe** → **Yes, delete …** removes it.

## 8. Theme
- [ ] **8.1** The first visit follows the computer's light/dark setting.
- [ ] **8.2** The ☾ Dark / ☀︎ Light button switches theme; the choice survives a reload.
- [ ] **8.3** Every text is readable in both themes (no faint grey on grey).

## 9. Keyboard only (no mouse)
- [ ] **9.1** Press Tab from the top: **Skip to content** appears first; Enter jumps past the menu.
- [ ] **9.2** Tab through each page: every link, button and field shows a thick blue ring; the order follows the screen.
- [ ] **9.3** Shopping list: Space ticks items. Planner dialog: Tab stays inside it until closed.

## 10. Screen sizes
- [ ] **10.1** Make the window very narrow (about phone width, 360px): no sideways scrolling on any page; the menu wraps; the planner shows one day per row.
- [ ] **10.2** Tablet (768px) and desktop (1024px, 1440px): cards form 2–4 columns; the recipe page puts the photo beside the ingredients from 1024px.

## 11. Production build and security
- [ ] **11.1** `npm run build && npm run preview`, open http://localhost:4173: everything above works.
- [ ] **11.2** DevTools → Console: no red errors and no "Content Security Policy" messages while using every page, saving a custom recipe and planning a meal.
- [ ] **11.3** DevTools → Lighthouse → Mobile → Analyze (on the preview or the live site, not `npm run dev`): Accessibility, Best practices and SEO **100**; Performance **83–97**; CLS **0**.
- [ ] **11.4** Optional: macOS Reduce motion on: nothing animates.

## 12. Firebase (after `.env.local` is set up)
- [ ] **12.1** No yellow banner. Firebase console → Authentication → Users: one anonymous user per browser.
- [ ] **12.2** Firestore → Data: `users/{uid}/favourites`, `weeks/{monday}`, `customRecipes` fill as you use the app.
- [ ] **12.3** A different browser (e.g. Safari) has its own empty data: it is a different anonymous user, and the rules stop it reading the first browser's data.
- [ ] **12.4** Turn off Wi-Fi, plan a meal, turn it back on: the offline banner shows, the change appears at once, and it reaches the other tab once you're back online.

---

**Results recorded during development (2026-12-19), on the production build under the CSP, without Firebase (localStorage mode):** 129 automated tests pass. Scripted headless-Chrome checks covered sections 2–10: search, filters, paging, detail, favourites in two tabs, planner with the optimistic "Saving…" state, the dialog's keyboard behaviour, shopping merge and ticks, the form's errors, refill and save, delete. No horizontal overflow, exactly one `h1`, no unnamed controls, no duplicate ids, no targets under 24px at 360/768/1024/1440 × 7 routes × both themes. Every Tab stop shows a 3px outline. No CSP violations. Lighthouse (mobile, simulated throttling, no gzip in `vite preview`): Discover, Favourites, Planner, Shopping, New recipe **97 / 100 / 100 / 100**; recipe detail **88 / 100 / 100 / 100** (LCP 3.7s: the photo's address is known only after the recipe request; see INTERVIEW_GUIDE §9). CLS **0** on every page. Measured re-renders (development Profiler): "Show 12 more" renders only the 12 new cards; a favourite toggle renders one card; a theme switch renders none.

**Firebase results (2026-12-19, owner's project, production build under the CSP):** no banner; anonymous sign-in works; a favourite saved in tab 1 appeared in tab 2; planner showed "Saving…" then saved; a tick made in tab 2 showed in tab 1; a custom recipe saved and was deleted. A second browser got a different uid and empty data. Security rules checked over the Firestore REST API with real tokens: own data 200; another user's data 403 (read and write); no sign-in 403; extra field 403; mismatched id 403; invalid week id 403; unknown collection 403. No CSP violations, no console errors. **12.4 (offline) still to be tried by hand.**

**Live site (https://mealmap-m9pk.onrender.com, 2026-12-19):** every route and refreshes of deep links work; only `dist/` is served; CSP and security headers present; brotli; hashed assets cached for a year. Firebase flows and rules re-checked live (same results as above). First live run found a CSP console error from Firebase's Google sign-in helper and a double anonymous sign-up (fixed, INTERVIEW_GUIDE §10 #7–#8). After the fix: one signUp per new visitor, none for a returning one; no console errors; no overflow at 360px; Lighthouse (mobile) Discover 83, recipe 85, Planner 95, Shopping 95, New recipe 97, Favourites 83 for Performance, and **100 / 100 / 100** for Accessibility / Best practices / SEO on all six; CLS 0.
