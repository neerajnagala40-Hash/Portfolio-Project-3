import { describe, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { makeStore } from '../src/app/makeStore.js';
import { toggleFavourite, favouritesReceived, selectFavouriteIdSet } from '../src/features/favourites/favouritesSlice.js';
import { setSlot, weekReceived, weekChanged, selectWeek, makePlannerState } from '../src/features/planner/plannerSlice.js';
import { saveCustomRecipe, selectCustomRecipe, customRecipesReceived } from '../src/features/custom/customRecipesSlice.js';
import { syncReady, writeErrorDismissed } from '../src/features/sync/syncSlice.js';
import { describeSyncError } from '../src/lib/syncErrors.js';

function makeFakeCloud() {
  const fake = {
    calls: [],
    saveFavourite: async function save(f) { fake.calls.push(['save', f.id, Object.keys(f).sort().join(',')]); },
    removeFavourite: async function remove(id) { fake.calls.push(['remove', id]); },
    setSlot: async function slot(w, k, e) { fake.calls.push(['slot', w, k, e ? e.id : null]); },
    setChecked: async function checked(w, k, c) { fake.calls.push(['checked', w, k, c]); },
    saveCustomRecipe: async function custom(r) { fake.calls.push(['custom', r.id]); },
    deleteCustomRecipe: async function del(id) { fake.calls.push(['delete', id]); }
  };
  return fake;
}

describe('cloud-backed slices', function cloudSuite() {
  let cloud;
  let store;

  beforeEach(function fresh() {
    cloud = makeFakeCloud();
    store = makeStore({
      extra: { getCloud: function get() { return Promise.resolve(cloud); } },
      preloadedState: { planner: makePlannerState(new Date(2026, 11, 19)) }
    });
  });

  test('this week starts on Monday', function thisWeek() {
    assert.equal(store.getState().planner.weekKey, '2026-12-14');
  });

  test('toggling saves a small copy, or removes', async function toggle() {
    const recipe = { id: '1', name: 'Pie', thumb: 't', category: 'Beef', area: 'British', ingredients: [{ name: 'x' }] };
    await store.dispatch(toggleFavourite({ recipe: recipe, isFavourite: false }));
    await store.dispatch(toggleFavourite({ recipe: recipe, isFavourite: true }));
    assert.deepEqual(cloud.calls, [['save', '1', 'area,category,id,name,thumb'], ['remove', '1']]);
  });

  test('snapshots replace the state; the id Set answers membership', function snapshots() {
    store.dispatch(favouritesReceived([{ id: '1' }, { id: '7' }]));
    const ids = selectFavouriteIdSet(store.getState());
    assert.equal(ids.has('7'), true);
    assert.equal(ids.has('2'), false);
    // Memoised: same input → same Set object (no needless re-renders).
    assert.equal(selectFavouriteIdSet(store.getState()), ids);
  });

  test('weeks are stored per Monday key', async function weeks() {
    await store.dispatch(setSlot({ weekKey: '2026-12-14', slotKey: 'mon-dinner', entry: { id: '9' } }));
    store.dispatch(weekReceived({ weekKey: '2026-12-14', data: { slots: { 'mon-dinner': { id: '9' } }, checked: {} } }));
    store.dispatch(weekChanged('2026-12-21'));
    assert.deepEqual(selectWeek(store.getState()).slots, {});
    assert.equal(selectWeek(store.getState(), '2026-12-14').slots['mon-dinner'].id, '9');
    assert.deepEqual(cloud.calls, [['slot', '2026-12-14', 'mon-dinner', '9']]);
  });

  test('custom recipes are found by id', async function custom() {
    await store.dispatch(saveCustomRecipe({ id: 'custom-1', name: 'Mine' }));
    store.dispatch(customRecipesReceived([{ id: 'custom-1', name: 'Mine' }]));
    assert.equal(selectCustomRecipe(store.getState(), 'custom-1').name, 'Mine');
    assert.equal(selectCustomRecipe(store.getState(), 'custom-2'), null);
  });

  test('any failed write shows one banner message (negative test)', async function writeFails() {
    cloud.setChecked = async function fail() { const e = new Error('nope'); e.code = 'permission-denied'; throw e; };
    await store.dispatch(syncReady({ mode: 'cloud' }));
    const { setChecked } = await import('../src/features/planner/plannerSlice.js');
    await store.dispatch(setChecked({ weekKey: '2026-12-14', itemKey: 'garlic', checked: true }));
    assert.match(store.getState().sync.writeError, /permission denied/);
    store.dispatch(writeErrorDismissed());
    assert.equal(store.getState().sync.writeError, null);
  });
});

describe('sync error messages', function messagesSuite() {
  test('known Firebase codes get plain messages', function known() {
    assert.match(describeSyncError({ code: 'auth/operation-not-allowed' }), /anonymous sign-in is disabled/);
    assert.match(describeSyncError({ code: 'unavailable' }), /unreachable/);
  });
  test('own messages pass through; unknown codes get a fallback', function others() {
    assert.equal(describeSyncError(new Error('Storage full.')), 'Storage full.');
    assert.equal(describeSyncError({ code: 'weird', message: 'x' }), 'Something went wrong while syncing your data.');
    assert.equal(describeSyncError(null), 'Something went wrong while syncing your data.');
  });
});
