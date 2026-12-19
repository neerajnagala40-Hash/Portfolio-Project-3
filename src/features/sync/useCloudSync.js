import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCloud } from '../../services/cloud.js';
import { describeSyncError } from '../../lib/syncErrors.js';
import { favouritesReceived } from '../favourites/favouritesSlice.js';
import { customRecipesReceived } from '../custom/customRecipesSlice.js';
import { weekReceived, selectWeekKey } from '../planner/plannerSlice.js';
import { syncReady, syncFailed, listenerFailed, selectSyncReady } from './syncSlice.js';

// Starts sign-in and the live listeners once, in RootLayout, so every page shares
// them. Each listener's unsubscribe runs in the effect cleanup: StrictMode mounts
// twice in development and would otherwise leave duplicate listeners behind.
export function useCloudSync() {
  const dispatch = useDispatch();
  const ready = useSelector(selectSyncReady);
  const weekKey = useSelector(selectWeekKey);

  useEffect(function startSync() {
    let cancelled = false;
    const stops = [];

    function onListenerError(error) {
      dispatch(listenerFailed(describeSyncError(error)));
    }

    getCloud()
      .then(function begin(cloud) {
        return cloud.start().then(function listen() {
          if (cancelled) return;
          stops.push(cloud.watchFavourites(function onFavs(list) { dispatch(favouritesReceived(list)); }, onListenerError));
          stops.push(cloud.watchCustomRecipes(function onCustom(list) { dispatch(customRecipesReceived(list)); }, onListenerError));
          dispatch(syncReady({ mode: cloud.mode }));
        });
      })
      .catch(function fail(error) {
        if (!cancelled) dispatch(syncFailed(describeSyncError(error)));
      });

    return function stopSync() {
      cancelled = true;
      stops.forEach(function stop(unsubscribe) { unsubscribe(); });
    };
  }, [dispatch]);

  // The visible week has its own listener, swapped when the user changes week.
  useEffect(function watchVisibleWeek() {
    if (!ready) return undefined;
    let cancelled = false;
    let stop = null;
    getCloud().then(function listen(cloud) {
      if (cancelled) return;
      stop = cloud.watchWeek(weekKey, function onWeek(data) {
        dispatch(weekReceived({ weekKey: weekKey, data: data }));
      }, function onError(error) {
        dispatch(listenerFailed(describeSyncError(error)));
      });
    });
    return function stopWeek() {
      cancelled = true;
      if (stop) stop();
    };
  }, [ready, weekKey, dispatch]);
}
