// Turns Firebase / storage errors into plain messages for the sync banner.
// Pure: reads only `code` and `message`.
const MESSAGES = {
  'auth/operation-not-allowed': 'Cloud sync is not switched on (anonymous sign-in is disabled in Firebase).',
  'auth/network-request-failed': 'Could not reach the sync service. Check your connection.',
  'auth/admin-restricted-operation': 'Cloud sync is not switched on (anonymous sign-in is disabled in Firebase).',
  'auth/invalid-api-key': 'Cloud sync is misconfigured (invalid Firebase API key).',
  'permission-denied': 'Your saved data could not be read: permission denied.',
  'unavailable': 'The sync service is unreachable. Changes will be sent when you are back online.',
  'resource-exhausted': 'The sync service is busy (quota reached). Please try again later.',
  'failed-precondition': 'Saved data is open in too many tabs. Close some tabs and reload.'
};

export function describeSyncError(error) {
  const err = error || {};
  if (err.code && MESSAGES[err.code]) {
    return MESSAGES[err.code];
  }
  if (err.message && !err.code) {
    // Our own errors (e.g. "storage full") are already written for people.
    return err.message;
  }
  return 'Something went wrong while syncing your data.';
}
