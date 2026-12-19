import { firebaseConfig, isFirebaseConfigured } from './firebaseConfig.js';
import { createLocalCloud } from './localCloud.js';

// One entry point for saved data. Both back ends offer the same methods (start,
// watchFavourites, watchWeek, watchCustomRecipes, saveFavourite, removeFavourite,
// setSlot, setChecked, saveCustomRecipe, deleteCustomRecipe), so the rest of the app
// never knows which one is running (adapter pattern).
//  - Firestore (the real one) when VITE_FIREBASE_… variables are set.
//  - localStorage when they are not, so the app still works fully on a fresh clone.
// Why a dynamic import: the Firebase SDK is the largest dependency; loading it in its
// own chunk keeps it out of the first download.
let cloudPromise = null;

export function getCloud() {
  if (!cloudPromise) {
    cloudPromise = isFirebaseConfigured
      ? import('./firestoreCloud.js').then(function create(m) { return m.createFirestoreCloud(firebaseConfig); })
      : Promise.resolve(createLocalCloud({
        storage: window.localStorage,
        onExternalChange: function listen(handler) {
          // The "storage" event fires in OTHER tabs when one tab writes, which gives
          // the same two-tab live sync as Firestore's onSnapshot.
          window.addEventListener('storage', handler);
          return function stop() { window.removeEventListener('storage', handler); };
        }
      }));
    // If loading fails (e.g. the chunk could not download), allow a later retry.
    cloudPromise.catch(function reset() { cloudPromise = null; });
  }
  return cloudPromise;
}
