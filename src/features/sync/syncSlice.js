import { createSlice, isRejected } from '@reduxjs/toolkit';
import { toggleFavourite } from '../favourites/favouritesSlice.js';
import { setSlot, setChecked } from '../planner/plannerSlice.js';
import { saveCustomRecipe, deleteCustomRecipe } from '../custom/customRecipesSlice.js';
import { describeSyncError } from '../../lib/syncErrors.js';

// Connection state for saved data, shown by SyncBanner.
const syncSlice = createSlice({
  name: 'sync',
  initialState: { mode: 'starting', error: null, writeError: null }, // mode: starting | cloud | local | failed
  reducers: {
    syncReady: function syncReady(state, action) {
      state.mode = action.payload.mode;
      state.error = null;
    },
    syncFailed: function syncFailed(state, action) {
      state.mode = 'failed';
      state.error = action.payload;
    },
    listenerFailed: function listenerFailed(state, action) {
      state.error = action.payload;
    },
    writeErrorDismissed: function writeErrorDismissed(state) {
      state.writeError = null;
    }
  },
  extraReducers: function buildExtra(builder) {
    // Any failed write, from any feature, lands here, so one banner reports them all.
    builder.addMatcher(
      isRejected(toggleFavourite, setSlot, setChecked, saveCustomRecipe, deleteCustomRecipe),
      function onWriteFailed(state, action) {
        state.writeError = describeSyncError(action.error);
      }
    );
  }
});

export const { syncReady, syncFailed, listenerFailed, writeErrorDismissed } = syncSlice.actions;
export const syncReducer = syncSlice.reducer;

export function selectSync(state) { return state.sync; }
export function selectSyncReady(state) { return state.sync.mode === 'cloud' || state.sync.mode === 'local'; }
