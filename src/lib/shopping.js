import { parseMeasure, formatAmount } from './quantity.js';

// Builds the week's shopping list from the planner slots.
// DSA, hashing: a Map keyed by the normalised ingredient name collects every use in
// ONE pass, O(n) for n ingredient lines, instead of comparing every pair (O(n²)).
// Inside each item, a second Map keyed by unit adds same-unit amounts.

export function normaliseIngredientName(name) {
  return typeof name === 'string' ? name.toLowerCase().trim().replace(/\s+/g, ' ') : '';
}

function capitalise(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Countable units read better in the plural ("4 cloves"); g, ml, tbsp… stay short.
const PLURALS = { clove: 'cloves', slice: 'slices', can: 'cans', tin: 'tins', cup: 'cups' };

function unitLabel(unit, amount) {
  return amount > 1 && PLURALS[unit] ? PLURALS[unit] : unit;
}

function formatQuantity(totals, notes) {
  const parts = [];
  totals.forEach(function addPart(amount, unit) {
    parts.push(unit ? `${formatAmount(amount)} ${unitLabel(unit, amount)}` : formatAmount(amount));
  });
  notes.forEach(function addNote(note) { parts.push(note); });
  return parts.join(' + ');
}

// Sorting: not-yet-ticked items first, then A–Z, O(n log n). Returns a new array.
export function sortShoppingList(items) {
  return items.slice().sort(function compare(a, b) {
    if (a.checked !== b.checked) return a.checked ? 1 : -1;
    return a.name.localeCompare(b.name);
  });
}

export function buildShoppingList(slots, checked) {
  const ticked = checked || {};
  const byName = new Map();

  Object.values(slots || {}).forEach(function addRecipe(entry) {
    if (!entry || !Array.isArray(entry.ingredients)) return;
    entry.ingredients.forEach(function addIngredient(ingredient) {
      const key = normaliseIngredientName(ingredient.name);
      if (!key) return;
      let item = byName.get(key);
      if (!item) {
        item = { key: key, name: capitalise(key), totals: new Map(), notes: new Set(), recipes: new Set() };
        byName.set(key, item);
      }
      const measure = parseMeasure(ingredient.measure);
      if (measure.amount !== null) {
        item.totals.set(measure.unit, (item.totals.get(measure.unit) || 0) + measure.amount);
      } else if (measure.text) {
        item.notes.add(measure.text);
      }
      item.recipes.add(entry.name);
    });
  });

  const items = [];
  byName.forEach(function toItem(item) {
    items.push({
      key: item.key,
      name: item.name,
      quantity: formatQuantity(item.totals, item.notes),
      recipes: Array.from(item.recipes),
      checked: Boolean(ticked[item.key])
    });
  });
  return sortShoppingList(items);
}
