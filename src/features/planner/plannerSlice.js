import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { mondayKey } from '../../lib/dates.js';
import { toPlanEntry } from '../../lib/recipeShape.js';
import { fetchRecipeById } from '../recipes/recipesSlice.js';

// The planner keeps one snapshot per week the user has opened, keyed by the Monday's
// date. The live listener for the visible week fills `weeks[weekKey]`.

export const setSlot = createAsyncThunk(
  'planner/setSlot',
  async function runSetSlot({ weekKey, slotKey, entry }, { extra }) {
    const cloud = await extra.getCloud();
    await cloud.setSlot(weekKey, slotKey, entry || null);
    return { weekKey: weekKey, slotKey: slotKey };
  }
);

export const setChecked = createAsyncThunk(
  'planner/setChecked',
  async function runSetChecked({ weekKey, itemKey, checked }, { extra }) {
    const cloud = await extra.getCloud();
    await cloud.setChecked(weekKey, itemKey, checked);
    return { weekKey: weekKey, itemKey: itemKey, checked: checked };
  }
);

// Lazy initial state: "this week" is worked out when the store is created, and
// tests can pass their own date through makePlannerState.
export function makePlannerState(today) {
  return { weekKey: mondayKey(today || new Date()), weeks: {} };
}

const plannerSlice = createSlice({
  name: 'planner',
  initialState: function init() { return makePlannerState(); },
  reducers: {
    weekChanged: function weekChanged(state, action) {
      state.weekKey = action.payload;
    },
    weekReceived: function weekReceived(state, action) {
      state.weeks[action.payload.weekKey] = action.payload.data;
    }
  }
});

export const { weekChanged, weekReceived } = plannerSlice.actions;
export const plannerReducer = plannerSlice.reducer;

const EMPTY_WEEK = { slots: {}, checked: {} };

export function selectWeekKey(state) { return state.planner.weekKey; }
export function selectWeek(state, weekKey) {
  return state.planner.weeks[weekKey || state.planner.weekKey] || EMPTY_WEEK;
}
export function selectWeekLoaded(state, weekKey) {
  return Boolean(state.planner.weeks[weekKey || state.planner.weekKey]);
}

// Builds the small copy a slot stores (with ingredients, for the shopping list).
// Favourites and search results only carry a summary, so the full recipe is
// fetched first (or taken from the cache / the custom recipes).
export const resolvePlanEntry = createAsyncThunk(
  'planner/resolveEntry',
  async function runResolve(recipeId, { dispatch, getState, rejectWithValue }) {
    const state = getState();
    const custom = state.customRecipes.items.find(function same(r) { return r.id === recipeId; });
    if (custom) return toPlanEntry(custom);
    const cached = state.recipes.details.byId[recipeId];
    if (cached) return toPlanEntry(cached);
    const result = await dispatch(fetchRecipeById(recipeId));
    if (fetchRecipeById.fulfilled.match(result)) return toPlanEntry(result.payload);
    return rejectWithValue(result.payload || { kind: 'unknown', message: 'Could not load that recipe.' });
  }
);
