// A hand-written Redux middleware (the course's middleware pattern): it sees every
// action, passes it on with next(action), and logs the action type and how long the
// reducers took. `log` and `now` are injected so it can be tested with fakes.
// Why only in development: logs are noise for users and cost a little time.

export function createLoggerMiddleware(options) {
  const log = options && options.log ? options.log : console.log;
  const now = options && options.now ? options.now : function defaultNow() { return Date.now(); };

  return function loggerMiddleware(storeApi) {
    return function wrapNext(next) {
      return function handleAction(action) {
        const started = now();
        const result = next(action);
        const elapsed = now() - started;
        const type = action && action.type ? action.type : '(thunk)';
        log(`[action] ${type} · ${elapsed.toFixed(1)} ms`, storeApi.getState());
        return result;
      };
    };
  };
}
