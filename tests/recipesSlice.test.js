import { describe, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { makeStore } from '../src/app/makeStore.js';
import {
  searchRecipes, fetchRecipeById, fetchFilterOptions, queryChanged, showMore,
  selectVisibleResults
} from '../src/features/recipes/recipesSlice.js';

function meal(id, name) { return { idMeal: id, strMeal: name, strMealThumb: `t${id}` }; }
const MANY = Array.from({ length: 30 }, function make(_, i) { return meal(String(i + 1), `Meal ${i + 1}`); });

// A fake API: each test decides how it behaves. `calls` records what was asked.
function makeFakeApi() {
  const fake = {
    calls: [],
    searchByName: async function searchByName(text) { fake.calls.push(['search', text]); return MANY; },
    filterBy: async function filterBy(type, value) { fake.calls.push([type, value]); return MANY.slice(0, 5); },
    lookup: async function lookup(id) { fake.calls.push(['lookup', id]); return { ...meal(id, 'Found'), strInstructions: 'Cook.' }; },
    listOptions: async function listOptions(type) { fake.calls.push(['list', type]); return ['A', 'B']; }
  };
  return fake;
}

describe('recipes slice', function sliceSuite() {
  let api;
  let store;

  // Lifecycle hook: every test starts with a fresh store and a fresh fake API.
  beforeEach(function freshStore() {
    api = makeFakeApi();
    store = makeStore({ extra: { api: api } });
  });

  test('a search loads results and shows the first 12 (async)', async function search() {
    const pending = store.dispatch(searchRecipes({ text: 'meal' }));
    assert.equal(store.getState().recipes.status, 'loading');
    await pending;
    const state = store.getState();
    assert.equal(state.recipes.status, 'succeeded');
    assert.equal(state.recipes.results.length, 30);
    assert.equal(selectVisibleResults(state).length, 12);
    store.dispatch(showMore());
    assert.equal(selectVisibleResults(store.getState()).length, 24);
  });

  test('text + filter intersect the two lists', async function combined() {
    await store.dispatch(searchRecipes({ text: 'meal', category: 'Beef' }));
    assert.deepEqual(api.calls, [['search', 'meal'], ['c', 'Beef']]);
    assert.equal(store.getState().recipes.results.length, 5);
  });

  test('a server error becomes a "server" error (negative test)', async function serverError() {
    api.searchByName = async function failing() { const e = new Error('500'); e.response = { status: 500 }; throw e; };
    await store.dispatch(searchRecipes({ text: 'x' }));
    const s = store.getState().recipes;
    assert.equal(s.status, 'failed');
    assert.equal(s.error.kind, 'server');
  });

  test('a timeout becomes a "timeout" error (negative test)', async function timeoutError() {
    api.filterBy = async function slow() { const e = new Error('timeout'); e.code = 'ECONNABORTED'; throw e; };
    await store.dispatch(searchRecipes({ area: 'Indian' }));
    assert.equal(store.getState().recipes.error.kind, 'timeout');
  });

  test('an older, slower response cannot overwrite a newer one (race)', async function race() {
    let releaseFirst;
    api.searchByName = function controlled(text) {
      if (text === 'first') {
        return new Promise(function wait(resolve) { releaseFirst = function go() { resolve([meal('1', 'Old')]); }; });
      }
      return Promise.resolve([meal('2', 'New')]);
    };
    const first = store.dispatch(searchRecipes({ text: 'first' }));
    await store.dispatch(searchRecipes({ text: 'second' }));
    releaseFirst();
    await first;
    assert.deepEqual(store.getState().recipes.results.map(function name(x) { return x.name; }), ['New']);
  });

  test('changing the query resets paging', async function resetPaging() {
    await store.dispatch(searchRecipes({}));
    store.dispatch(showMore());
    store.dispatch(queryChanged({ text: 'soup' }));
    assert.equal(store.getState().recipes.visibleCount, 12);
    assert.equal(store.getState().recipes.query.text, 'soup');
  });

  test('details are cached: a second lookup sends no request', async function cache() {
    await store.dispatch(fetchRecipeById('7'));
    await store.dispatch(fetchRecipeById('7'));
    assert.deepEqual(api.calls, [['lookup', '7']]);
    assert.equal(store.getState().recipes.details.byId['7'].steps[0], 'Cook.');
  });

  test('a missing recipe is "not-found"; custom ids never hit the API', async function notFound() {
    api.lookup = async function none() { return null; };
    await store.dispatch(fetchRecipeById('999'));
    assert.equal(store.getState().recipes.details.error['999'].kind, 'not-found');
    await store.dispatch(fetchRecipeById('custom-abc'));
    assert.equal(store.getState().recipes.details.status['custom-abc'], undefined);
  });

  test('filter options load once', async function options() {
    await store.dispatch(fetchFilterOptions('categories'));
    await store.dispatch(fetchFilterOptions('categories'));
    assert.deepEqual(api.calls, [['list', 'c']]);
    assert.deepEqual(store.getState().recipes.options.categories.values, ['A', 'B']);
  });
});
