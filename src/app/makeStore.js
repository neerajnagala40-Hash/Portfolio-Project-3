import { configureStore } from '@reduxjs/toolkit';
import { recipesReducer } from '../features/recipes/recipesSlice.js';
import { favouritesReducer } from '../features/favourites/favouritesSlice.js';
import { plannerReducer } from '../features/planner/plannerSlice.js';
import { customRecipesReducer } from '../features/custom/customRecipesSlice.js';
import { syncReducer } from '../features/sync/syncSlice.js';

// Why a factory: the app makes one store with real services; tests make fresh stores
// with fake services (passed in as `extra`) and no logger.
export function makeStore(options) {
  const opts = options || {};
  return configureStore({
    reducer: {
      recipes: recipesReducer,
      favourites: favouritesReducer,
      planner: plannerReducer,
      customRecipes: customRecipesReducer,
      sync: syncReducer
    },
    preloadedState: opts.preloadedState,
    middleware: function buildMiddleware(getDefaultMiddleware) {
      const base = getDefaultMiddleware({ thunk: { extraArgument: opts.extra || {} } });
      return opts.logger ? base.concat(opts.logger) : base;
    }
  });
}
