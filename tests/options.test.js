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

import { thumbSrcSet, sizedThumb } from '../src/lib/images.js';

describe('image sizes', function imageSuite() {
  test('cards stop at the medium photo; the recipe page may use large', function caps() {
    const r = { id: '1', thumb: 'https://x/a.jpg' };
    assert.equal(thumbSrcSet(r, 'medium'), 'https://x/a.jpg/small 200w, https://x/a.jpg/medium 350w');
    assert.match(thumbSrcSet(r), /large 700w$/);
  });
  test('custom recipe photos are used as given (negative test)', function custom() {
    const c = { id: 'custom-abc-1234', thumb: 'https://example.org/p.jpg' };
    assert.equal(thumbSrcSet(c), undefined);
    assert.equal(sizedThumb(c, 'small'), 'https://example.org/p.jpg');
    assert.equal(sizedThumb({ id: '1', thumb: '' }, 'small'), '');
  });
});
