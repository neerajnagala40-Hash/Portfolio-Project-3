import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { RecipeApiError } from '../../lib/errors.js';
import { toSummary, toRecipe, isCustomId } from '../../lib/recipeShape.js';
import { intersectRecipeLists, planRequests, normaliseQuery } from '../../lib/filters.js';
import { PAGE_SIZE, nextVisibleCount } from '../../lib/paging.js';

// Why the API comes from `extra` (the thunk's extra argument) instead of an import:
// this file stays free of Axios, so node:test can run the thunks against a fake API
// that succeeds, fails or times out.

function isOnline() {
  return typeof navigator === 'undefined' ? undefined : navigator.onLine;
}

function toRejection(error, rejectWithValue) {
  return rejectWithValue(RecipeApiError.from(error, isOnline()).toJSON());
}

export const searchRecipes = createAsyncThunk(
  'recipes/search',
  async function runSearch(query, { extra, signal, rejectWithValue }) {
    try {
      const requests = planRequests(query);
      // All requests run in parallel; total time is the slowest one, not the sum.
      const lists = await Promise.all(requests.map(function send(req) {
        const call = req.type === 'search'
          ? extra.api.searchByName(req.value, { signal: signal })
          : extra.api.filterBy(req.type, req.value, { signal: signal });
        return call.then(function summarise(meals) { return meals.map(toSummary); });
      }));
      return intersectRecipeLists(lists);
    } catch (error) {
      return toRejection(error, rejectWithValue);
    }
  }
);

export const fetchRecipeById = createAsyncThunk(
  'recipes/fetchById',
  async function runLookup(id, { extra, signal, rejectWithValue }) {
    try {
      const meal = await extra.api.lookup(id, { signal: signal });
      if (!meal) {
        throw new RecipeApiError('not-found', undefined, 404);
      }
      return toRecipe(meal);
    } catch (error) {
      return toRejection(error, rejectWithValue);
    }
  },
  {
    // Skip the request if the recipe is already loaded or loading (cache), and
    // never ask TheMealDB for a custom recipe.
    condition: function shouldFetch(id, { getState }) {
      if (isCustomId(id)) return false;
      const status = getState().recipes.details.status[id];
      return status !== 'loading' && status !== 'succeeded';
    }
  }
);

const OPTION_TYPES = { categories: 'c', areas: 'a', ingredients: 'i' };

export const fetchFilterOptions = createAsyncThunk(
  'recipes/fetchOptions',
  async function runOptions(kind, { extra, rejectWithValue }) {
    try {
      const values = await extra.api.listOptions(OPTION_TYPES[kind]);
      return { kind: kind, values: values };
    } catch (error) {
      return toRejection(error, rejectWithValue);
    }
  },
  {
    condition: function shouldFetchOptions(kind, { getState }) {
      const status = getState().recipes.options[kind].status;
      return status !== 'loading' && status !== 'succeeded';
    }
  }
);

// A stable string for a query, used to know whether results are already loaded.
export function queryKey(query) {
  const q = normaliseQuery(query || {});
  return [q.text.toLowerCase(), q.category, q.area, q.ingredient.toLowerCase()].join('|');
}

export const EMPTY_QUERY = { text: '', category: '', area: '', ingredient: '' };

function emptyOption() {
  return { values: [], status: 'idle' };
}

export const initialRecipesState = {
  query: EMPTY_QUERY,
  results: [],
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  currentRequestId: null,
  loadedKey: null, // the query the current results belong to (skip re-fetching on "Back")
  visibleCount: PAGE_SIZE,
  details: { byId: {}, status: {}, error: {} },
  options: { categories: emptyOption(), areas: emptyOption(), ingredients: emptyOption() }
};

const recipesSlice = createSlice({
  name: 'recipes',
  initialState: initialRecipesState,
  reducers: {
    queryChanged: function queryChanged(state, action) {
      state.query = normaliseQuery({ ...state.query, ...action.payload });
      state.visibleCount = PAGE_SIZE;
    },
    filtersCleared: function filtersCleared(state) {
      state.query = EMPTY_QUERY;
      state.visibleCount = PAGE_SIZE;
    },
    showMore: function showMore(state) {
      state.visibleCount = nextVisibleCount(state.visibleCount, state.results.length);
    }
  },
  extraReducers: function buildExtra(builder) {
    builder
      .addCase(searchRecipes.pending, function onPending(state, action) {
        state.status = 'loading';
        state.error = null;
        // Why remember the request id: if the user types fast, an older, slower
        // response must not overwrite a newer one (race condition).
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(searchRecipes.fulfilled, function onFulfilled(state, action) {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.status = 'succeeded';
        state.results = action.payload;
        state.loadedKey = queryKey(action.meta.arg);
        state.visibleCount = PAGE_SIZE;
        state.currentRequestId = null;
      })
      .addCase(searchRecipes.rejected, function onRejected(state, action) {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.currentRequestId = null;
        if (action.meta.aborted) {
          // A newer search cancelled this one; it isn't an error the user should see.
          return;
        }
        state.status = 'failed';
        state.error = action.payload || { kind: 'unknown', message: 'Something went wrong.', status: null };
      })
      .addCase(fetchRecipeById.pending, function onDetailPending(state, action) {
        state.details.status[action.meta.arg] = 'loading';
        delete state.details.error[action.meta.arg];
      })
      .addCase(fetchRecipeById.fulfilled, function onDetailFulfilled(state, action) {
        state.details.byId[action.payload.id] = action.payload;
        state.details.status[action.meta.arg] = 'succeeded';
      })
      .addCase(fetchRecipeById.rejected, function onDetailRejected(state, action) {
        if (action.meta.aborted) {
          // Leaving the page cancelled it; next visit may try again.
          delete state.details.status[action.meta.arg];
          return;
        }
        state.details.status[action.meta.arg] = 'failed';
        state.details.error[action.meta.arg] = action.payload || { kind: 'unknown', message: 'Something went wrong.', status: null };
      })
      .addCase(fetchFilterOptions.pending, function onOptionsPending(state, action) {
        state.options[action.meta.arg].status = 'loading';
      })
      .addCase(fetchFilterOptions.fulfilled, function onOptionsFulfilled(state, action) {
        state.options[action.payload.kind] = { values: action.payload.values, status: 'succeeded' };
      })
      .addCase(fetchFilterOptions.rejected, function onOptionsRejected(state, action) {
        state.options[action.meta.arg].status = 'failed';
      });
  }
});

export const { queryChanged, filtersCleared, showMore } = recipesSlice.actions;
export const recipesReducer = recipesSlice.reducer;

// Selectors. createSelector memoises: the same inputs return the same array, so
// memoised components don't re-render for nothing.
export function selectRecipes(state) { return state.recipes; }
export function selectQuery(state) { return state.recipes.query; }
export function selectResults(state) { return state.recipes.results; }
export function selectVisibleCount(state) { return state.recipes.visibleCount; }

export const selectVisibleResults = createSelector(
  [selectResults, selectVisibleCount],
  function sliceVisible(results, count) { return results.slice(0, count); }
);

export function selectRecipeDetail(state, id) {
  return state.recipes.details.byId[id] || null;
}
export function selectRecipeDetailStatus(state, id) {
  return state.recipes.details.status[id] || 'idle';
}
export function selectRecipeDetailError(state, id) {
  return state.recipes.details.error[id] || null;
}
export function selectOptions(state, kind) {
  return state.recipes.options[kind];
}
