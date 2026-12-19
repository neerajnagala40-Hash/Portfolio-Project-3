// A custom error class for everything that can go wrong when talking to TheMealDB.
// Why a class: the UI needs to tell "you're offline" from "timed out" from "not
// found" to show the right message, and `instanceof` / `kind` make that explicit.
// Pure: it reads plain error objects (Axios-shaped) but never imports Axios.

export const ERROR_KINDS = ['offline', 'timeout', 'not-found', 'server', 'canceled', 'unknown'];

const MESSAGES = {
  offline: 'You seem to be offline. Check your connection and try again.',
  timeout: 'The recipe service took too long to answer. Please try again.',
  'not-found': 'We could not find that recipe.',
  server: 'The recipe service is having trouble right now. Please try again in a moment.',
  canceled: 'The request was cancelled.',
  unknown: 'Something went wrong while loading recipes.'
};

export class RecipeApiError extends Error {
  constructor(kind, message, status) {
    super(message || MESSAGES[kind] || MESSAGES.unknown);
    this.name = 'RecipeApiError';
    this.kind = ERROR_KINDS.includes(kind) ? kind : 'unknown';
    this.status = status === undefined ? null : status;
  }

  // Why toJSON: Redux state must be serialisable, so thunks store this plain shape.
  toJSON() {
    return { kind: this.kind, message: this.message, status: this.status };
  }

  // Turns any thrown value into a RecipeApiError.
  // `isOnline` is passed in (navigator.onLine in the app) so this stays testable.
  static from(error, isOnline) {
    if (error instanceof RecipeApiError) {
      return error;
    }
    const err = error || {};
    if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError' || err.name === 'AbortError') {
      return new RecipeApiError('canceled');
    }
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return new RecipeApiError('timeout');
    }
    if (err.response && typeof err.response.status === 'number') {
      const status = err.response.status;
      if (status === 404) {
        return new RecipeApiError('not-found', undefined, status);
      }
      return new RecipeApiError('server', undefined, status);
    }
    if (isOnline === false || err.code === 'ERR_NETWORK') {
      return new RecipeApiError('offline');
    }
    return new RecipeApiError('unknown');
  }
}
