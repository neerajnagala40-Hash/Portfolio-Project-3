import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { toSummary, toRecipe, splitSteps, isCustomId, toPlanEntry } from '../src/lib/recipeShape.js';

const MEAL = {
  idMeal: '52772', strMeal: ' Teriyaki Chicken ', strMealThumb: 'https://x/img.jpg',
  strCategory: 'Chicken', strArea: 'Japanese',
  strInstructions: 'Preheat oven.\r\n\r\nSTEP 2 Mix sauce.\n3. Bake.',
  strIngredient1: 'soy sauce', strMeasure1: '3/4 cup',
  strIngredient2: '', strMeasure2: '',
  strIngredient3: 'chicken breasts', strMeasure3: '2',
  strIngredient4: null, strMeasure4: null,
  strYoutube: 'https://youtube.com/watch?v=1', strTags: 'Meat, Casserole', strSource: null
};

describe('recipe shape', function shapeSuite() {
  test('summary keeps the card fields and trims', function summary() {
    assert.deepEqual(toSummary(MEAL), { id: '52772', name: 'Teriyaki Chicken', thumb: 'https://x/img.jpg', category: 'Chicken', area: 'Japanese' });
  });
  test('recipe collects only filled ingredients', function ingredients() {
    const r = toRecipe(MEAL);
    assert.deepEqual(r.ingredients, [{ name: 'soy sauce', measure: '3/4 cup' }, { name: 'chicken breasts', measure: '2' }]);
    assert.deepEqual(r.tags, ['Meat', 'Casserole']);
    assert.equal(r.source, '');
  });
  test('steps drop blank lines and "STEP n" prefixes', function steps() {
    assert.deepEqual(splitSteps(MEAL.strInstructions), ['Preheat oven.', 'Mix sauce.', 'Bake.']);
    assert.deepEqual(splitSteps(null), []);
  });
  test('custom ids are recognised', function custom() {
    assert.equal(isCustomId('custom-abc'), true);
    assert.equal(isCustomId('52772'), false);
    assert.equal(isCustomId(undefined), false);
  });
  test('plan entry is a small copy with ingredients', function planEntry() {
    const entry = toPlanEntry(toRecipe(MEAL));
    assert.deepEqual(Object.keys(entry).sort(), ['id', 'ingredients', 'name', 'thumb']);
    assert.equal(entry.ingredients.length, 2);
  });
});
