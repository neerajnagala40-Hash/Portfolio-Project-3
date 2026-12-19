import { describe, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createLocalCloud, LOCAL_KEY } from '../src/services/localCloud.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: function getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem: function setItem(k, v) { map.set(k, String(v)); },
    map: map
  };
}

describe('local cloud (localStorage back end)', function localSuite() {
  let storage;
  let cloud;
  let external;

  beforeEach(function fresh() {
    storage = memoryStorage();
    external = null;
    cloud = createLocalCloud({
      storage: storage,
      onExternalChange: function capture(handler) { external = handler; return function stop() { external = null; }; }
    });
  });

  test('watchers get the current data at once, then every change', async function liveUpdates() {
    const seen = [];
    const stop = cloud.watchFavourites(function onData(list) { seen.push(list.map(function id(f) { return f.id; })); });
    await cloud.saveFavourite({ id: '1', name: 'A' });
    await cloud.saveFavourite({ id: '2', name: 'B' });
    await cloud.removeFavourite('1');
    stop();
    await cloud.saveFavourite({ id: '3', name: 'C' });
    assert.equal(seen.length, 4); // initial + 3 changes, nothing after stop()
    assert.deepEqual(seen[0], []);
    assert.deepEqual(seen[3], ['2']);
  });

  test('week slots and check-offs merge without touching each other', async function weeks() {
    let latest = null;
    cloud.watchWeek('2026-12-14', function onData(week) { latest = week; });
    await cloud.setSlot('2026-12-14', 'mon-dinner', { id: '9', name: 'Pie', ingredients: [] });
    await cloud.setChecked('2026-12-14', 'garlic', true);
    await cloud.setSlot('2026-12-14', 'tue-lunch', { id: '8', name: 'Soup', ingredients: [] });
    await cloud.setSlot('2026-12-14', 'tue-lunch', null);
    assert.deepEqual(Object.keys(latest.slots), ['mon-dinner']);
    assert.deepEqual(latest.checked, { garlic: true });
  });

  test('another tab\'s write reaches this tab through the storage event', async function twoTabs() {
    let latest = null;
    cloud.watchFavourites(function onData(list) { latest = list; });
    const otherTab = createLocalCloud({ storage: storage });
    await otherTab.saveFavourite({ id: '5', name: 'From tab 2' });
    external({ key: LOCAL_KEY });
    assert.equal(latest[0].name, 'From tab 2');
  });

  test('corrupted storage starts fresh instead of crashing (negative test)', function corrupted() {
    storage.setItem(LOCAL_KEY, '{not json');
    let latest = null;
    cloud.watchCustomRecipes(function onData(list) { latest = list; });
    assert.deepEqual(latest, []);
  });

  test('a full storage rejects the write (negative test)', async function full() {
    storage.setItem = function throwFull() { throw new Error('QuotaExceededError'); };
    await assert.rejects(cloud.saveFavourite({ id: '1' }), /could not save/);
  });
});
