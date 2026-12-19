// The localStorage back end. Same methods as firestoreCloud.js. Plain JS with the
// storage injected, so tests run it with an in-memory fake.

export const LOCAL_KEY = 'mealmap-local-v1';

function emptyData() {
  return { version: 1, favourites: {}, weeks: {}, customRecipes: {} };
}

export function createLocalCloud(options) {
  const storage = options.storage;
  const onExternalChange = options.onExternalChange;
  const listeners = new Set();
  let stopExternal = null;

  function read() {
    try {
      const raw = storage.getItem(LOCAL_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && parsed.version === 1) {
        return { ...emptyData(), ...parsed };
      }
    } catch (error) {
      // Corrupted JSON: start fresh rather than crash.
    }
    return emptyData();
  }

  function write(data) {
    try {
      storage.setItem(LOCAL_KEY, JSON.stringify(data));
    } catch (error) {
      return Promise.reject(new Error('This browser could not save your change (storage full or blocked).'));
    }
    notify();
    return Promise.resolve();
  }

  function snapshotFor(listener, data) {
    if (listener.type === 'favourites') {
      return Object.values(data.favourites).sort(function newestFirst(a, b) { return (b.savedAt || 0) - (a.savedAt || 0); });
    }
    if (listener.type === 'customRecipes') {
      return Object.values(data.customRecipes).sort(function newestFirst(a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    }
    const week = data.weeks[listener.weekKey] || {};
    return { slots: week.slots || {}, checked: week.checked || {} };
  }

  function notify() {
    const data = read();
    listeners.forEach(function call(listener) { listener.onData(snapshotFor(listener, data)); });
  }

  function watch(listener) {
    listeners.add(listener);
    if (onExternalChange && !stopExternal) {
      stopExternal = onExternalChange(function handle(event) {
        if (!event || event.key === LOCAL_KEY || event.key === null) notify();
      });
    }
    // Like onSnapshot, deliver the current data right away.
    listener.onData(snapshotFor(listener, read()));
    return function unsubscribe() {
      listeners.delete(listener);
      if (listeners.size === 0 && stopExternal) {
        stopExternal();
        stopExternal = null;
      }
    };
  }

  function updateWeek(weekKey, change) {
    const data = read();
    const week = data.weeks[weekKey] || { slots: {}, checked: {} };
    data.weeks[weekKey] = change({ slots: { ...week.slots }, checked: { ...week.checked } });
    return write(data);
  }

  return {
    mode: 'local',
    start: function start() { return Promise.resolve('local'); },
    watchFavourites: function watchFavourites(onData) { return watch({ type: 'favourites', onData: onData }); },
    watchCustomRecipes: function watchCustomRecipes(onData) { return watch({ type: 'customRecipes', onData: onData }); },
    watchWeek: function watchWeek(weekKey, onData) { return watch({ type: 'week', weekKey: weekKey, onData: onData }); },
    saveFavourite: function saveFavourite(favourite) {
      const data = read();
      data.favourites[favourite.id] = { ...favourite, savedAt: Date.now() };
      return write(data);
    },
    removeFavourite: function removeFavourite(id) {
      const data = read();
      delete data.favourites[id];
      return write(data);
    },
    setSlot: function setSlot(weekKey, key, entry) {
      return updateWeek(weekKey, function change(week) {
        if (entry) week.slots[key] = entry; else delete week.slots[key];
        return week;
      });
    },
    setChecked: function setChecked(weekKey, itemKey, checked) {
      return updateWeek(weekKey, function change(week) {
        if (checked) week.checked[itemKey] = true; else delete week.checked[itemKey];
        return week;
      });
    },
    saveCustomRecipe: function saveCustomRecipe(recipe) {
      const data = read();
      data.customRecipes[recipe.id] = { ...recipe, createdAt: Date.now() };
      return write(data);
    },
    deleteCustomRecipe: function deleteCustomRecipe(id) {
      const data = read();
      delete data.customRecipes[id];
      return write(data);
    }
  };
}
