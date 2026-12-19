import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createLoggerMiddleware } from '../src/app/loggerMiddleware.js';
import { makeStore } from '../src/app/makeStore.js';
import { queryChanged } from '../src/features/recipes/recipesSlice.js';

describe('logger middleware', function loggerSuite() {
  test('logs the action type and time, and passes the action on', function logs() {
    const lines = [];
    let clock = 0;
    const logger = createLoggerMiddleware({
      log: function capture(line) { lines.push(line); },
      now: function fakeNow() { clock += 2; return clock; }
    });
    const store = makeStore({ logger: logger });
    store.dispatch(queryChanged({ text: 'pie' }));
    assert.equal(store.getState().recipes.query.text, 'pie');
    assert.deepEqual(lines, ['[action] recipes/queryChanged · 2.0 ms']);
  });
});
