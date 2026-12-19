// Reads TheMealDB's free-text measures ("200g", "1 1/2 cups", "½ tsp", "pinch") into
// { amount, unit, text } with regular expressions, so same-unit amounts can be added.
// Why not convert every unit: "1 cup" of flour vs. grams depends on the food, so only
// identical units are added; anything else is listed side by side (honest merging).

const UNIT_ALIASES = {
  g: 'g', gr: 'g', gram: 'g', grams: 'g', gm: 'g',
  kg: 'kg', kilo: 'kg', kilos: 'kg', kilogram: 'kg', kilograms: 'kg',
  mg: 'mg',
  ml: 'ml', millilitre: 'ml', millilitres: 'ml', milliliter: 'ml', milliliters: 'ml',
  cl: 'cl', dl: 'dl',
  l: 'l', litre: 'l', litres: 'l', liter: 'l', liters: 'l',
  cup: 'cup', cups: 'cup',
  tbsp: 'tbsp', tbs: 'tbsp', tblsp: 'tbsp', tbls: 'tbsp', tablespoon: 'tbsp', tablespoons: 'tbsp',
  tsp: 'tsp', tsps: 'tsp', teaspoon: 'tsp', teaspoons: 'tsp',
  oz: 'oz', ounce: 'oz', ounces: 'oz',
  lb: 'lb', lbs: 'lb', pound: 'lb', pounds: 'lb',
  clove: 'clove', cloves: 'clove',
  slice: 'slice', slices: 'slice',
  can: 'can', cans: 'can', tin: 'tin', tins: 'tin'
};

const UNICODE_FRACTIONS = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅛': '1/8' };

// A number: "1 1/2", "1/2", "1.5" or "1,5", "200".
const NUMBER = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)/;
// A range like "2-3" or "2 to 3" is not added up (which number would we use?).
const RANGE = /^\d+(?:[.,]\d+)?\s*(?:-|–|to)\s*\d/;
// The first word after the number, e.g. "g" in "200g", "cups" in "2 cups chopped".
const UNIT_WORD = /^([a-zA-Z]+)\.?/;

function toNumber(text) {
  const mixed = /^(\d+)\s+(\d+)\/(\d+)$/.exec(text);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const fraction = /^(\d+)\/(\d+)$/.exec(text);
  if (fraction) return Number(fraction[2]) === 0 ? NaN : Number(fraction[1]) / Number(fraction[2]);
  return Number(text.replace(',', '.'));
}

export function parseMeasure(measure) {
  const raw = typeof measure === 'string' ? measure.trim() : '';
  if (!raw) return { amount: null, unit: null, text: '' };

  // "1½" → "1 1/2", "½" → "1/2"
  const text = raw.replace(/(\d)?\s*([½¼¾⅓⅔⅛])/g, function expand(match, whole, symbol) {
    return whole ? `${whole} ${UNICODE_FRACTIONS[symbol]}` : UNICODE_FRACTIONS[symbol];
  }).trim();

  if (RANGE.test(text)) return { amount: null, unit: null, text: raw.toLowerCase() };

  const number = NUMBER.exec(text);
  if (!number) return { amount: null, unit: null, text: raw.toLowerCase() };

  const amount = toNumber(number[1]);
  if (!Number.isFinite(amount) || amount <= 0) return { amount: null, unit: null, text: raw.toLowerCase() };

  const rest = text.slice(number[0].length).trim();
  const word = UNIT_WORD.exec(rest);
  if (!word) return { amount: amount, unit: '', text: '' };
  const lower = word[1].toLowerCase();
  // Known units are normalised ("tablespoons" → "tbsp"); other words such as "large"
  // are kept, so "2 large" + "1 large" still adds up to "3 large".
  return { amount: amount, unit: UNIT_ALIASES[lower] || lower, text: '' };
}

const NICE_FRACTIONS = [[0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1 / 3, '⅓'], [2 / 3, '⅔']];

export function formatAmount(amount) {
  const whole = Math.floor(amount);
  const part = amount - whole;
  for (const [value, symbol] of NICE_FRACTIONS) {
    if (Math.abs(part - value) < 0.01) return whole > 0 ? `${whole}${symbol}` : symbol;
  }
  return String(Number(amount.toFixed(2)));
}
