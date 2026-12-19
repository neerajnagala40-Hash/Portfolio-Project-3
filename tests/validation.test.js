import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRecipe, buildCustomRecipe, makeCustomId } from '../src/lib/validation.js';
import { ingredientRowsReducer, initRows } from '../src/features/custom/ingredientRowsReducer.js';

const GOOD = {
  name: 'Grandma\'s soup', category: 'Soup', area: 'Indian',
  instructions: 'Chop the onions.\nSimmer everything for 20 minutes.',
  ingredients: [{ name: 'Onion', measure: '2' }, { name: '', measure: '' }],
  thumb: '', youtube: 'https://www.youtube.com/watch?v=abc'
};

describe('custom recipe validation', function validationSuite() {
  test('a complete recipe is valid', function valid() {
    assert.deepEqual(validateRecipe(GOOD), { valid: true, errors: {} });
  });
  test('reports every problem at once (negative test)', function invalid() {
    const { valid, errors } = validateRecipe({ name: 'ab', instructions: 'short', ingredients: [{ name: ' ' }], thumb: 'http://x.com/a.jpg', youtube: 'https://vimeo.com/1' });
    assert.equal(valid, false);
    assert.deepEqual(Object.keys(errors).sort(), ['ingredients', 'instructions', 'name', 'thumb', 'youtube']);
  });
  test('ids are prefixed and repeatable', function ids() {
    assert.equal(makeCustomId(1000, 0), 'custom-rs-0000');
    assert.match(makeCustomId(Date.now(), Math.random()), /^custom-[a-z0-9]+-[a-z0-9]{4}$/);
  });
  test('builds a recipe in the same shape as API recipes', function build() {
    const r = buildCustomRecipe(GOOD, 'custom-1');
    assert.equal(r.custom, true);
    assert.deepEqual(r.ingredients, [{ name: 'Onion', measure: '2' }]);
    assert.deepEqual(r.steps, ['Chop the onions.', 'Simmer everything for 20 minutes.']);
  });
});

describe('ingredient rows reducer (useReducer)', function reducerSuite() {
  test('add, change, remove', function flow() {
    let s = initRows();
    s = ingredientRowsReducer(s, { type: 'added' });
    s = ingredientRowsReducer(s, { type: 'changed', id: 2, field: 'name', value: 'Garlic' });
    assert.deepEqual(s.rows.map(function n(r) { return r.name; }), ['', 'Garlic']);
    s = ingredientRowsReducer(s, { type: 'removed', id: 1 });
    assert.deepEqual(s.rows, [{ id: 2, name: 'Garlic', measure: '' }]);
  });
  test('removing the last row leaves one empty row', function lastRow() {
    const s = ingredientRowsReducer(initRows(), { type: 'removed', id: 1 });
    assert.equal(s.rows.length, 1);
    assert.equal(s.rows[0].name, '');
    assert.notEqual(s.rows[0].id, 1); // new id, so React treats it as a new input
  });
  test('stops at 30 rows; unknown actions throw (negative tests)', function limits() {
    let s = initRows();
    for (let i = 0; i < 40; i++) s = ingredientRowsReducer(s, { type: 'added' });
    assert.equal(s.rows.length, 30);
    assert.throws(function bad() { ingredientRowsReducer(s, { type: 'nope' }); }, /Unknown action/);
    assert.deepEqual(ingredientRowsReducer(s, { type: 'reset' }), initRows());
  });
});
