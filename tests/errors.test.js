import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { RecipeApiError } from '../src/lib/errors.js';

describe('RecipeApiError.from', function errorSuite() {
  test('is a real Error subclass', function subclass() {
    const e = new RecipeApiError('timeout');
    assert.ok(e instanceof Error);
    assert.ok(e instanceof RecipeApiError);
    assert.equal(e.name, 'RecipeApiError');
  });
  test('maps an Axios timeout', function timeout() {
    assert.equal(RecipeApiError.from({ code: 'ECONNABORTED' }).kind, 'timeout');
  });
  test('maps a cancelled request', function canceled() {
    assert.equal(RecipeApiError.from({ code: 'ERR_CANCELED' }).kind, 'canceled');
  });
  test('maps 404 to not-found and 5xx to server', function statuses() {
    assert.equal(RecipeApiError.from({ response: { status: 404 } }).kind, 'not-found');
    const e = RecipeApiError.from({ response: { status: 503 } });
    assert.equal(e.kind, 'server');
    assert.equal(e.status, 503);
  });
  test('maps a network error to offline', function offline() {
    assert.equal(RecipeApiError.from({ code: 'ERR_NETWORK' }).kind, 'offline');
    assert.equal(RecipeApiError.from(new Error('x'), false).kind, 'offline');
  });
  test('unknown values become unknown (negative test)', function unknown() {
    assert.equal(RecipeApiError.from(undefined).kind, 'unknown');
    assert.equal(RecipeApiError.from('boom', true).kind, 'unknown');
    assert.equal(new RecipeApiError('made-up').kind, 'unknown');
  });
  test('keeps an existing RecipeApiError and serialises to plain data', function keeps() {
    const original = new RecipeApiError('not-found', undefined, 404);
    assert.equal(RecipeApiError.from(original), original);
    assert.deepEqual(Object.keys(original.toJSON()).sort(), ['kind', 'message', 'status']);
  });
});
