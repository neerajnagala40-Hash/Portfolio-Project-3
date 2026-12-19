import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { toFavourite } from '../../lib/recipeShape.js';

// Favourites live in Firestore. The slice holds the latest snapshot that the live
// listener delivered; writes go to the cloud and come back through the listener.
// Why no reducer for "add": the snapshot is the single source of truth, so two tabs
// can't disagree. Firestore fires the local snapshot instantly (latency
// compensation), so the heart still fills at once.

export const toggleFavourite = createAsyncThunk(
  'favourites/toggle',
  async function runToggle({ recipe, isFavourite }, { extra }) {
    const cloud = await extra.getCloud();
    if (isFavourite) {
      await cloud.removeFavourite(recipe.id);
    } else {
      await cloud.saveFavourite(toFavourite(recipe));
    }
    return { id: recipe.id, saved: !isFavourite };
  }
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: { items: [], status: 'idle' }, // idle | ready
  reducers: {
    favouritesReceived: function favouritesReceived(state, action) {
      state.items = action.payload;
      state.status = 'ready';
    }
  }
});

export const { favouritesReceived } = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;

export function selectFavourites(state) { return state.favourites.items; }
export function selectFavouritesStatus(state) { return state.favourites.status; }

// DSA: a Set of ids gives O(1) "is this a favourite?" for every card on every
// render, instead of searching the array (O(f)) each time. Memoised, so the Set is
// rebuilt only when the favourites change.
export const selectFavouriteIdSet = createSelector([selectFavourites], function buildSet(items) {
  return new Set(items.map(function getId(item) { return item.id; }));
});
