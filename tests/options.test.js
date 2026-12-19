import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { toOptions } from '../src/lib/options.js';

describe('filter options', function optionsSuite() {
  test('cuisines show the adjective but filter by country', function cuisines() {
    const out = toOptions('a', [
      { strArea: 'Indian', strCountry: 'India' },
      { strArea: 'British', strCountry: 'United Kingdom' },
      { strArea: null, strCountry: 'Afghanistan' }
    ]);
    assert.deepEqual(out, [
      { label: 'Afghanistan', value: 'Afghanistan' },
      { label: 'British', value: 'United Kingdom' },
      { label: 'Indian', value: 'India' }
    ]);
  });
  test('drops blanks and duplicates (negative test)', function dedupe() {
    const out = toOptions('c', [{ strCategory: 'Beef' }, { strCategory: ' ' }, { strCategory: 'Beef' }, {}]);
    assert.deepEqual(out, [{ label: 'Beef', value: 'Beef' }]);
  });
});
