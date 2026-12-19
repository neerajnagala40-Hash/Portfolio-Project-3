import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildShoppingList, normaliseIngredientName, sortShoppingList } from '../src/lib/shopping.js';

const SLOTS = {
  'mon-dinner': { id: '1', name: 'Curry', ingredients: [
    { name: 'Chicken Breast', measure: '200g' }, { name: 'Garlic', measure: '2 cloves' }, { name: 'Salt', measure: 'pinch' }
  ] },
  'tue-dinner': { id: '2', name: 'Stir fry', ingredients: [
    { name: 'chicken  breast', measure: '300 g' }, { name: 'garlic', measure: '1 tbsp' }, { name: 'salt', measure: 'Pinch' }, { name: 'Rice', measure: '1 cup' }
  ] },
  'wed-lunch': null
};

describe('shopping list merge (hashing)', function shoppingSuite() {
  test('names are normalised for the Map key', function normalise() {
    assert.equal(normaliseIngredientName('  Chicken   BREAST '), 'chicken breast');
    assert.equal(normaliseIngredientName(undefined), '');
  });

  test('same ingredient from two recipes becomes one line; same units add up', function merge() {
    const list = buildShoppingList(SLOTS, {});
    const chicken = list.find(function c(i) { return i.key === 'chicken breast'; });
    assert.equal(chicken.quantity, '500 g');
    assert.deepEqual(chicken.recipes, ['Curry', 'Stir fry']);
    assert.equal(list.length, 4);
  });

  test('mixed units sit side by side; repeated notes appear once', function mixed() {
    const list = buildShoppingList(SLOTS, {});
    assert.equal(list.find(function g(i) { return i.key === 'garlic'; }).quantity, '2 cloves + 1 tbsp');
    assert.equal(list.find(function s(i) { return i.key === 'salt'; }).quantity, 'pinch');
  });

  test('ticked items go last, the rest A–Z', function order() {
    const list = buildShoppingList(SLOTS, { garlic: true });
    assert.deepEqual(list.map(function n(i) { return i.name; }), ['Chicken breast', 'Rice', 'Salt', 'Garlic']);
    assert.equal(list[3].checked, true);
  });

  test('empty or missing data gives an empty list (negative test)', function empty() {
    assert.deepEqual(buildShoppingList({}, {}), []);
    assert.deepEqual(buildShoppingList(undefined, undefined), []);
    assert.deepEqual(buildShoppingList({ x: { name: 'Bad', ingredients: [{ name: '' }] } }), []);
  });

  test('sorting does not change the original array', function pure() {
    const items = [{ name: 'b', checked: false }, { name: 'a', checked: false }];
    const sorted = sortShoppingList(items);
    assert.equal(items[0].name, 'b');
    assert.equal(sorted[0].name, 'a');
  });
});
