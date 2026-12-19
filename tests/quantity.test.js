import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMeasure, formatAmount } from '../src/lib/quantity.js';

describe('parseMeasure (regular expressions)', function parseSuite() {
  const cases = [
    ['200g', 200, 'g'], ['200 grams', 200, 'g'], ['1 1/2 cups', 1.5, 'cup'], ['1/2 cup', 0.5, 'cup'],
    ['½ tsp', 0.5, 'tsp'], ['1½ tbs', 1.5, 'tbsp'], ['2 Tablespoons', 2, 'tbsp'], ['1.5kg', 1.5, 'kg'],
    ['1,5 l', 1.5, 'l'], ['3', 3, ''], ['2 large', 2, 'large'], ['4 cloves chopped', 4, 'clove'], ['1 tsp.', 1, 'tsp']
  ];
  for (const [input, amount, unit] of cases) {
    test(`"${input}" → ${amount} ${unit}`, function parses() {
      const m = parseMeasure(input);
      assert.equal(m.amount, amount);
      assert.equal(m.unit, unit);
    });
  }
  test('words without numbers stay as text', function words() {
    assert.deepEqual(parseMeasure('Pinch'), { amount: null, unit: null, text: 'pinch' });
    assert.deepEqual(parseMeasure('to taste'), { amount: null, unit: null, text: 'to taste' });
  });
  test('ranges, zero and nonsense are not added up (negative tests)', function negatives() {
    assert.equal(parseMeasure('2-3 tbsp').amount, null);
    assert.equal(parseMeasure('2 to 3 cups').amount, null);
    assert.equal(parseMeasure('0 g').amount, null);
    assert.equal(parseMeasure('1/0 cup').amount, null);
    assert.deepEqual(parseMeasure(''), { amount: null, unit: null, text: '' });
    assert.deepEqual(parseMeasure(null), { amount: null, unit: null, text: '' });
  });
});

describe('formatAmount', function formatSuite() {
  test('shows friendly fractions and trims decimals', function format() {
    assert.equal(formatAmount(1.5), '1½');
    assert.equal(formatAmount(0.25), '¼');
    assert.equal(formatAmount(2), '2');
    assert.equal(formatAmount(1 / 3 + 1 / 3), '⅔');
    assert.equal(formatAmount(0.125), '0.13');
  });
});
