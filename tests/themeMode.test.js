import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveInitialMode, nextMode } from '../src/lib/themeMode.js';

describe('theme mode', function themeSuite() {
  test('a saved choice wins over the system setting', function savedWins() {
    assert.equal(resolveInitialMode('light', true), 'light');
    assert.equal(resolveInitialMode('dark', false), 'dark');
  });
  test('falls back to the system setting', function systemFallback() {
    assert.equal(resolveInitialMode(null, true), 'dark');
    assert.equal(resolveInitialMode(null, false), 'light');
  });
  test('ignores corrupted saved values (negative test)', function corrupted() {
    assert.equal(resolveInitialMode('purple', false), 'light');
    assert.equal(resolveInitialMode('', true), 'dark');
  });
  test('toggles between the two modes', function toggles() {
    assert.equal(nextMode('light'), 'dark');
    assert.equal(nextMode('dark'), 'light');
  });
});
