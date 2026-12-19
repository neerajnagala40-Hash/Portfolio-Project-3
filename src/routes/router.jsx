import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from './RootLayout.jsx';
import { RouteError } from './RouteError.jsx';

// Why lazy pages: the first visit downloads only the page it opens. Each page is its
// own chunk; Suspense in RootLayout shows a placeholder while it loads.
// React.lazy needs a default export, so each import is mapped to its named export.
const DiscoverPage = lazy(function loadDiscover() {
  return import('./DiscoverPage.jsx').then(function pick(m) { return { default: m.DiscoverPage }; });
});
const RecipePage = lazy(function loadRecipe() {
  return import('./RecipePage.jsx').then(function pick(m) { return { default: m.RecipePage }; });
});
const FavouritesPage = lazy(function loadFavourites() {
  return import('./FavouritesPage.jsx').then(function pick(m) { return { default: m.FavouritesPage }; });
});
const PlannerPage = lazy(function loadPlanner() {
  return import('./PlannerPage.jsx').then(function pick(m) { return { default: m.PlannerPage }; });
});
const ShoppingPage = lazy(function loadShopping() {
  return import('./ShoppingPage.jsx').then(function pick(m) { return { default: m.ShoppingPage }; });
});
const NewRecipePage = lazy(function loadNewRecipe() {
  return import('./NewRecipePage.jsx').then(function pick(m) { return { default: m.NewRecipePage }; });
});
const NotFoundPage = lazy(function loadNotFound() {
  return import('./NotFoundPage.jsx').then(function pick(m) { return { default: m.NotFoundPage }; });
});

// Nested routes: every page renders inside RootLayout's <Outlet />.
// "recipes/new" is a static path, so React Router ranks it above "recipes/:id".
export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <DiscoverPage /> },
      { path: 'recipes/new', element: <NewRecipePage /> },
      { path: 'recipes/:id', element: <RecipePage /> },
      { path: 'favourites', element: <FavouritesPage /> },
      { path: 'planner', element: <PlannerPage /> },
      { path: 'shopping', element: <ShoppingPage /> },
      { path: '*', element: <NotFoundPage /> }
    ]
  }
]);
