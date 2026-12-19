import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, onSnapshot, setDoc, deleteDoc, deleteField, serverTimestamp, query, orderBy
} from 'firebase/firestore';

// The Firestore back end. Data lives under users/{uid}/…, and the security rules
// (firestore.rules) only let each anonymous user read and write their own subtree.
//   users/{uid}/favourites/{recipeId}
//   users/{uid}/weeks/{mondayDate}      { slots: { "mon-dinner": entry }, checked: { "garlic": true } }
//   users/{uid}/customRecipes/{custom-…}

// serverTimestamp() is null in the local copy until the server confirms;
// "estimate" gives a local time instead, so sorting works immediately.
const SNAPSHOT_OPTIONS = { serverTimestamps: 'estimate' };

function toMillis(value) {
  return value && typeof value.toMillis === 'function' ? value.toMillis() : 0;
}

export function createFirestoreCloud(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  // Why a persistent cache: data shows instantly from IndexedDB on reload, writes made
  // offline are queued and sent later, and the tab manager lets several tabs share it.
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });
  let uid = null;

  function userDoc() {
    if (!uid) throw new Error('Not signed in yet.');
    return ['users', uid];
  }

  function start() {
    return new Promise(function waitForUser(resolve, reject) {
      // Anonymous auth: a returning browser keeps its uid (stored by Firebase), a new
      // browser silently gets one. No login screen.
      const stop = onAuthStateChanged(auth, function onUser(user) {
        if (user) {
          stop();
          uid = user.uid;
          resolve(uid);
        } else {
          signInAnonymously(auth).catch(function fail(error) { stop(); reject(error); });
        }
      }, function onError(error) { stop(); reject(error); });
    });
  }

  function watchCollection(name, timeField, onData, onError) {
    const ref = query(collection(db, ...userDoc(), name), orderBy(timeField, 'desc'));
    // onSnapshot: Firestore pushes every change (from this tab, other tabs or other
    // devices) to this callback in real time. It returns the function that stops it.
    return onSnapshot(ref, function onSnap(snap) {
      onData(snap.docs.map(function toData(d) {
        const data = d.data(SNAPSHOT_OPTIONS);
        return { ...data, [timeField]: toMillis(data[timeField]) };
      }));
    }, onError);
  }

  return {
    mode: 'cloud',
    start: start,
    watchFavourites: function watchFavourites(onData, onError) {
      return watchCollection('favourites', 'savedAt', onData, onError);
    },
    watchCustomRecipes: function watchCustomRecipes(onData, onError) {
      return watchCollection('customRecipes', 'createdAt', onData, onError);
    },
    watchWeek: function watchWeek(weekKey, onData, onError) {
      return onSnapshot(doc(db, ...userDoc(), 'weeks', weekKey), function onSnap(snap) {
        const data = snap.exists() ? snap.data(SNAPSHOT_OPTIONS) : {};
        onData({ slots: data.slots || {}, checked: data.checked || {} });
      }, onError);
    },
    saveFavourite: function saveFavourite(favourite) {
      return setDoc(doc(db, ...userDoc(), 'favourites', favourite.id), { ...favourite, savedAt: serverTimestamp() });
    },
    removeFavourite: function removeFavourite(id) {
      return deleteDoc(doc(db, ...userDoc(), 'favourites', id));
    },
    // merge: true changes only the named slot; deleteField() removes a key from the map.
    setSlot: function setSlot(weekKey, key, entry) {
      return setDoc(doc(db, ...userDoc(), 'weeks', weekKey), { slots: { [key]: entry || deleteField() } }, { merge: true });
    },
    setChecked: function setChecked(weekKey, itemKey, checked) {
      return setDoc(doc(db, ...userDoc(), 'weeks', weekKey), { checked: { [itemKey]: checked ? true : deleteField() } }, { merge: true });
    },
    saveCustomRecipe: function saveCustomRecipe(recipe) {
      return setDoc(doc(db, ...userDoc(), 'customRecipes', recipe.id), { ...recipe, createdAt: serverTimestamp() });
    },
    deleteCustomRecipe: function deleteCustomRecipe(id) {
      return deleteDoc(doc(db, ...userDoc(), 'customRecipes', id));
    }
  };
}
