import { configureStore } from '@reduxjs/toolkit';
import { recipesReducer } from '../features/recipes/recipesSlice.js';

// Why a factory: the app makes one store with real services; tests make fresh stores
// with fake services (passed in as `extra`) and no logger.
export function makeStore(options) {
  const opts = options || {};
  return configureStore({
    reducer: {
      recipes: recipesReducer
    },
    preloadedState: opts.preloadedState,
    middleware: function buildMiddleware(getDefaultMiddleware) {
      const base = getDefaultMiddleware({ thunk: { extraArgument: opts.extra || {} } });
      return opts.logger ? base.concat(opts.logger) : base;
    }
  });
}
