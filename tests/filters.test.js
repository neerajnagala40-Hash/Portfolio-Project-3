import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { intersectRecipeLists, planRequests, hasActiveQuery } from '../src/lib/filters.js';
import { PAGE_SIZE, nextVisibleCount, hasMore, remaining } from '../src/lib/paging.js';

function r(id, extra) { return { id: id, name: `R${id}`, thumb: '', category: '', area: '', ...extra }; }

describe('intersectRecipeLists', function intersectSuite() {
  test('keeps only ids present in every list', function common() {
    const out = intersectRecipeLists([[r('1'), r('2'), r('3')], [r('3'), r('2')], [r('2'), r('9'), r('3')]]);
    assert.deepEqual(out.map(function id(x) { return x.id; }), ['2', '3']);
  });
  test('keeps the first list\'s order and merges fields', function order() {
    const search = [r('5', { category: 'Beef' }), r('4', { category: 'Beef' })];
    const filter = [r('4', { thumb: 't4' }), r('5', { thumb: 't5' })];
    const out = intersectRecipeLists([search, filter]);
    assert.deepEqual(out.map(function id(x) { return x.id; }), ['5', '4']);
    assert.equal(out[0].category, 'Beef');
  });
  test('empty and single inputs', function edges() {
    assert.deepEqual(intersectRecipeLists([]), []);
    assert.deepEqual(intersectRecipeLists([[r('1')]]).length, 1);
    assert.deepEqual(intersectRecipeLists([[r('1')], []]), []);
  });
});

describe('planRequests', function planSuite() {
  test('one request per active part of the query', function parts() {
    assert.deepEqual(planRequests({ text: ' pie ', category: 'Beef', area: '', ingredient: 'garlic' }), [
      { type: 'search', value: 'pie' }, { type: 'c', value: 'Beef' }, { type: 'i', value: 'garlic' }
    ]);
  });
  test('an empty query asks for the starter selection', function empty() {
    assert.deepEqual(planRequests({}), [{ type: 'search', value: '' }]);
    assert.equal(hasActiveQuery({ text: '', category: '' }), false);
  });
});

describe('paging', function pagingSuite() {
  test('shows 12 more, never past the total', function more() {
    assert.equal(nextVisibleCount(PAGE_SIZE, 30), 24);
    assert.equal(nextVisibleCount(24, 30), 30);
    assert.equal(hasMore(24, 30), true);
    assert.equal(hasMore(30, 30), false);
    assert.equal(remaining(24, 30), 6);
    assert.equal(remaining(40, 30), 0);
  });
});
