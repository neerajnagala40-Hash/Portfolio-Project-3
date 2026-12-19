import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONTENT_SECURITY_POLICY } from '../security-headers.js';

describe('security headers', function headersSuite() {
  test('render.yaml serves the same CSP as local preview', function sameCsp() {
    const yaml = readFileSync(new URL('../render.yaml', import.meta.url), 'utf8');
    assert.ok(yaml.includes(`value: "${CONTENT_SECURITY_POLICY}"`), 'CSP in render.yaml differs from security-headers.js');
  });
  test('scripts only from our own site; no framing', function strict() {
    assert.match(CONTENT_SECURITY_POLICY, /script-src 'self'(;|$)/);
    assert.match(CONTENT_SECURITY_POLICY, /frame-ancestors 'none'/);
    assert.doesNotMatch(CONTENT_SECURITY_POLICY, /unsafe-eval/);
  });
});
