import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously
} from 'firebase/auth';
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
  // Why initializeAuth instead of getAuth(): getAuth() also sets up Google/popup
  // sign-in, which loads a script from apis.google.com. MealMap only signs in
  // anonymously, so that script is never needed, and our CSP (script-src 'self')
  // blocked it with a console error on the live site (INTERVIEW_GUIDE §10 #7).
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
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

  let startPromise = null;

  function start() {
    // Why authStateReady() and a single promise: onAuthStateChanged reports "no user"
    // more than once while Firebase restores a saved session, and each report started
    // a sign-in, so a new visitor got TWO anonymous accounts (INTERVIEW_GUIDE §10 #8).
    // Now we wait until the saved session (if any) is loaded, then sign in at most once.
    if (!startPromise) {
      startPromise = auth.authStateReady()
        .then(function ensureUser() {
          return auth.currentUser ? auth.currentUser : signInAnonymously(auth).then(function pick(cred) { return cred.user; });
        })
        .then(function remember(user) {
          uid = user.uid;
          return uid;
        });
      startPromise.catch(function allowRetry() { startPromise = null; });
    }
    return startPromise;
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
