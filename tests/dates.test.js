import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mondayKey, addWeeks, addDays, weekDays, formatWeekRange, isValidDateKey, slotKey, isValidSlotKey, formatShortDate
} from '../src/lib/dates.js';

describe('week dates', function datesSuite() {
  test('mondayKey finds the Monday of any day', function monday() {
    assert.equal(mondayKey(new Date(2026, 11, 19)), '2026-12-14'); // Saturday
    assert.equal(mondayKey(new Date(2026, 11, 14)), '2026-12-14'); // Monday itself
    assert.equal(mondayKey(new Date(2026, 11, 20)), '2026-12-14'); // Sunday belongs to the week before
    assert.equal(mondayKey(new Date(2027, 0, 1)), '2026-12-28');   // across the new year
  });
  test('adding weeks crosses months, years and DST', function add() {
    assert.equal(addWeeks('2026-12-28', 1), '2027-01-04');
    assert.equal(addWeeks('2026-12-14', -1), '2026-12-07');
    assert.equal(addDays('2026-03-23', 7), '2026-03-30'); // spans the EU clock change
    assert.equal(addDays('2028-02-28', 1), '2028-02-29'); // leap year
  });
  test('weekDays lists Monday to Sunday with dates', function days() {
    const days = weekDays('2026-12-14');
    assert.equal(days.length, 7);
    assert.equal(days[0].key, 'mon');
    assert.equal(days[6].date, '2026-12-20');
  });
  test('formats ranges', function format() {
    assert.equal(formatWeekRange('2026-12-14'), '14 – 20 Dec 2026');
    assert.equal(formatWeekRange('2026-12-28'), '28 Dec – 3 Jan 2027');
    assert.equal(formatShortDate('2026-12-14'), '14 Dec');
  });
  test('validates keys (negative tests)', function validate() {
    assert.equal(isValidDateKey('2026-12-14'), true);
    assert.equal(isValidDateKey('2026-02-30'), false);
    assert.equal(isValidDateKey('14/12/2026'), false);
    assert.equal(isValidDateKey(undefined), false);
    assert.equal(isValidSlotKey(slotKey('mon', 'dinner')), true);
    assert.equal(isValidSlotKey('mon-supper'), false);
    assert.equal(isValidSlotKey('funday-lunch'), false);
  });
});
